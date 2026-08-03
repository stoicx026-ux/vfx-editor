import { renderLayerPanel } from "./ui/layerPanel.js";
import { renderAudioTimeline, renderTimeline } from "./ui/timeline.js";
import {
	createCompositor,
	addLayerToComposite,
	renderCompositeFrame,
} from "./engine/compositor.js";
import {
	initBackgroundRemovalModel,
	removeBackgroundFromFrame,
} from "./engine/backgroundRemoval.js";
import { initFFmpeg, exportFramesToVideo } from "./utils/ffmpeg.js";
import {
	addLayer,
	getProjectState,
	getLayersSortedByZIndex,
} from "./state/projectState.js";
import {
	initTransformOverlay,
	redrawTransformOverlay,
	setTransformOverlayChangeHandler,
	setActiveLayer,
} from "./ui/transformOverlay.js";
import { createSnapControls } from "./ui/snapControls.js";
import { createExportSettingsUI } from "./ui/exportSettings.js";

async function exportCurrentFrame(canvas) {
	const state = getProjectState();
	const ffmpeg = await initFFmpeg();
	const frame = canvas.toDataURL("image/png");
	const result = await exportFramesToVideo(ffmpeg, [frame], {
		fileName: "preview-export.mp4",
		width: state.exportSettings.resolution.width,
		height: state.exportSettings.resolution.height,
		fps: state.exportSettings.fps,
	});
	return result;
}

function bootEditor() {
	const previewCanvas = document.getElementById("preview-canvas");
	let hasExportedInitialFrame = false;

	initTransformOverlay();
	createSnapControls();
	createExportSettingsUI();

	addLayer({ id: "layer1", type: "video", zIndex: 0, color: "#0d6efd", opacity: 0.5 });
	addLayer({ id: "layer2", type: "video", zIndex: 1, color: "#20c997", opacity: 0.5 });
	setActiveLayer("layer2");

	const renderEditor = () => {
		const layers = getLayersSortedByZIndex();

		renderLayerPanel(renderEditor);
		renderTimeline(renderEditor);
		renderAudioTimeline(renderEditor);

		if (previewCanvas) {
			previewCanvas.width = 1280;
			previewCanvas.height = 720;

			const compositor = createCompositor();
			layers.forEach((layer) => addLayerToComposite(compositor, layer));

			const ctx = previewCanvas.getContext("2d");
			if (ctx) {
				renderCompositeFrame(
					compositor,
					ctx,
					previewCanvas.width,
					previewCanvas.height
				);
				redrawTransformOverlay();

				const frame = ctx.getImageData(
					0,
					0,
					previewCanvas.width,
					previewCanvas.height
				);
				const model = initBackgroundRemovalModel();
				const cutout = removeBackgroundFromFrame(model, frame);
				ctx.putImageData(cutout, 0, 0);

				if (!hasExportedInitialFrame) {
					void exportCurrentFrame(previewCanvas);
					hasExportedInitialFrame = true;
				}
			}

		}
	};

	setTransformOverlayChangeHandler(renderEditor);

	renderEditor();
}

bootEditor();
