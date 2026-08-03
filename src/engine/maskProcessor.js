import { getProjectState } from "../state/projectState.js";

export function applyMaskToLayer(layerId, maskDataURL) {
	const state = getProjectState();
	const layer = state.layers.find((candidate) => candidate.id === layerId);
	if (!layer) {
		return;
	}

	layer.mask = maskDataURL;
}

export function applyMaskToFrame(ctx, layer) {
	if (!layer.mask) {
		return;
	}

	const maskImg = new Image();
	maskImg.src = layer.mask;

	maskImg.onload = () => {
		ctx.globalCompositeOperation = "destination-out";
		ctx.drawImage(maskImg, 0, 0);
		ctx.globalCompositeOperation = "source-over";
	};
}
