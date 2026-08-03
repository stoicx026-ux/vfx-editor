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
	const anySolo = state.layers.some((layer) => layer.solo);
	let drawIndex = 0;

	orderedLayers.forEach((layer) => {
		if (anySolo && !layer.solo) {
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
		drawLayer(context, layer, layerFrame, frame);
	});

	context.globalAlpha = 1;
}

export function drawLayer(ctx, layer, imageFrame, timelineFrame) {
	ctx.save();

	const pos = getInterpolatedValue(layer, "position", timelineFrame);
	if (pos) {
		layer.transform.x = pos.x;
		layer.transform.y = pos.y;
	}

	const scale = getInterpolatedValue(layer, "scale", timelineFrame);
	if (scale) {
		layer.transform.scale = scale.value;
	}

	const rotation = getInterpolatedValue(layer, "rotation", timelineFrame);
	if (rotation) {
		layer.transform.rotation = rotation.value;
	}

	const opacity = getInterpolatedValue(layer, "opacity", timelineFrame);
	if (opacity) {
		layer.opacity = opacity.value;
	}

	applyTransforms(ctx, layer);
	ctx.globalAlpha = layer.opacity;
	ctx.drawImage(imageFrame, 0, 0);

	applyMaskToFrame(ctx, layer);

	ctx.restore();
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
