import {
	loadSegmentationModel,
	predictForegroundMask,
} from "../models/segmentationModel.js";

export function initBackgroundRemovalModel() {
	return loadSegmentationModel();
}

export function removeBackgroundFromFrame(model, imageData) {
	const out = new ImageData(
		new Uint8ClampedArray(imageData.data),
		imageData.width,
		imageData.height
	);
	const mask = predictForegroundMask(model, imageData);

	for (let i = 0; i < mask.length; i += 1) {
		const alphaIndex = i * 4 + 3;
		out.data[alphaIndex] = mask[i];
	}

	return out;
}

export function removeBackgroundFromClip(model, frames) {
	return frames.map((frame) => removeBackgroundFromFrame(model, frame));
}
