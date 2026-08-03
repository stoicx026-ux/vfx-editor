import { applyMaskToFrame } from "./maskProcessor.js";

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

	orderedLayers.forEach((layer, index) => {
		drawLayer(context, layer, index, width, height);
	});

	context.globalAlpha = 1;
}

function drawLayer(ctx, layer, index, width, height) {
	ctx.fillStyle = layer.color || `hsl(${index * 55} 75% 50%)`;
	ctx.globalAlpha = layer.opacity ?? 0.6;
	ctx.fillRect(30 + index * 20, 30 + index * 14, width / 2, height / 3);

	applyMaskToFrame(ctx, layer);
}
