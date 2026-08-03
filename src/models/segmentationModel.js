export function loadSegmentationModel() {
	return {
		name: "mock-segmentation-model",
		version: "0.1.0",
	};
}

export function predictForegroundMask(model, imageData) {
	const mask = new Uint8ClampedArray(imageData.width * imageData.height);

	for (let i = 0; i < mask.length; i += 1) {
		mask[i] = model && i % 5 !== 0 ? 255 : 0;
	}

	return mask;
}
