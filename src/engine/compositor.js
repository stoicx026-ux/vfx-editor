import { applyMaskToFrame } from "./maskProcessor.js";
import { applyTransforms } from "./transforms.js";
import { getProjectState } from "../state/projectState.js";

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

	orderedLayers.forEach((layer, index) => {
		if (!layer.visible) {
			return;
		}

		if (frame < layer.startFrame || frame > layer.endFrame) {
			return;
		}

		const frame = createLayerFrame(layer, index, width, height);
		drawLayer(context, layer, frame);
	});

	context.globalAlpha = 1;
}

export function drawLayer(ctx, layer, frame) {
	ctx.save();

	applyTransforms(ctx, layer);
	ctx.globalAlpha = layer.opacity ?? 0.6;
	ctx.drawImage(frame, 0, 0);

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
