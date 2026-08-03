import { applyMaskToFrame } from "./maskProcessor.js";
import { applyTransforms } from "./transforms.js";
import { getProjectState } from "../state/projectState.js";
import { getInterpolatedValue } from "./keyframes.js";

export function createCompositor() {
	return {
		layers: [],
	};
}

export function addLayerToComposite(compositor, layer) {
	compositor.layers.push(layer);
}

export function renderCompositeFrame(compositor, context, width, height) {
	context.clearRect(0, 0, width, height);
	context.fillStyle = "#0e1724";
	context.fillRect(0, 0, width, height);

	const orderedLayers = [...compositor.layers].sort(
		(a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0)
	);
	const state = getProjectState();
	const frame = state.timeline.currentFrame;
	const anySolo =
		state.layers.some((layer) => layer.solo) ||
		state.layerGroups.some((group) => group.solo);
	let drawIndex = 0;

	orderedLayers.forEach((layer) => {
		const group = findGroupForLayer(state, layer.id);

		if (anySolo && !layer.solo && !(group && group.solo)) {
			return;
		}

		if (group && !group.visible) {
			return;
		}

		if (!layer.visible) {
			return;
		}

		if (frame < layer.startFrame || frame > layer.endFrame) {
			return;
		}

		const layerFrame = createLayerFrame(layer, drawIndex, width, height);
		drawIndex += 1;

		if (group) {
			context.save();
			applyTransforms(context, { transform: group.transform });
		}

		if (state.motionBlur.enabled) {
			const samples = Math.max(1, state.motionBlur.samples);
			for (let i = 0; i < samples; i += 1) {
				const subFrame = frame + i / samples;
				drawLayerWithSubframe(context, layer, layerFrame, subFrame, samples);
			}
		} else {
			drawLayer(context, layer, layerFrame, frame);
		}

		if (group) {
			context.restore();
		}
	});

	context.globalAlpha = 1;
}

export function drawLayer(ctx, layer, imageFrame, timelineFrame) {
	ctx.save();
	const resolved = resolveLayerState(layer, timelineFrame);

	applyTransforms(ctx, { transform: resolved.transform });
	ctx.globalAlpha = resolved.opacity;
	ctx.drawImage(imageFrame, 0, 0);

	applyMaskToFrame(ctx, { ...layer, transform: resolved.transform });

	ctx.restore();
}

function drawLayerWithSubframe(ctx, layer, imageFrame, subFrame, sampleCount) {
	ctx.save();
	const resolved = resolveLayerState(layer, subFrame);

	applyTransforms(ctx, { transform: resolved.transform });
	ctx.globalAlpha = resolved.opacity / sampleCount;
	ctx.drawImage(imageFrame, 0, 0);

	applyMaskToFrame(ctx, { ...layer, transform: resolved.transform });

	ctx.restore();
}

function resolveLayerState(layer, timelineFrame) {
	const transform = {
		x: layer.transform.x,
		y: layer.transform.y,
		scale: layer.transform.scale,
		rotation: layer.transform.rotation,
	};
	let opacity = layer.opacity;

	const pos = getInterpolatedValue(layer, "position", timelineFrame);
	if (pos) {
		transform.x = pos.x;
		transform.y = pos.y;
	}

	const scale = getInterpolatedValue(layer, "scale", timelineFrame);
	if (scale) {
		transform.scale = scale.value;
	}

	const rotation = getInterpolatedValue(layer, "rotation", timelineFrame);
	if (rotation) {
		transform.rotation = rotation.value;
	}

	const opacityValue = getInterpolatedValue(layer, "opacity", timelineFrame);
	if (opacityValue) {
		opacity = opacityValue.value;
	}

	return { transform, opacity };
}

function findGroupForLayer(state, layerId) {
	return state.layerGroups.find((group) => group.layers.includes(layerId)) || null;
}

function createLayerFrame(layer, index, width, height) {
	const frame = document.createElement("canvas");
	frame.width = width;
	frame.height = height;

	const frameCtx = frame.getContext("2d");
	if (!frameCtx) {
		return frame;
	}

	frameCtx.fillStyle = layer.color || `hsl(${index * 55} 75% 50%)`;
	frameCtx.fillRect(30 + index * 20, 30 + index * 14, width / 2, height / 3);

	return frame;
}
