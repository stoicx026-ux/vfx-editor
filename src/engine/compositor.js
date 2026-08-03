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

	compositor.layers.forEach((layer, index) => {
		context.fillStyle = layer.color || `hsl(${index * 55} 75% 50%)`;
		context.globalAlpha = layer.opacity ?? 0.6;
		context.fillRect(30 + index * 20, 30 + index * 14, width / 2, height / 3);
	});

	context.globalAlpha = 1;
}
