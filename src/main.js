import { createMaskEditor } from "./ui/maskEditor.js";
import { createLayerPanel } from "./ui/layerPanel.js";
import { createTimeline } from "./ui/timeline.js";
import { createPreviewWindow } from "./ui/previewWindow.js";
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
	getLayersSortedByZIndex,
	moveLayerDown,
	moveLayerUp,
} from "./state/projectState.js";

async function exportCurrentFrame(canvas) {
	const ffmpeg = await initFFmpeg();
	const frame = canvas.toDataURL("image/png");
	const result = await exportFramesToVideo(ffmpeg, [frame], {
		fileName: "preview-export.mp4",
	});
	return result;
}

function bootEditor() {
	const layerPanel = document.getElementById("layer-panel");
	const preview = document.getElementById("preview-window");
	const timeline = document.getElementById("timeline");
	let hasExportedInitialFrame = false;

	addLayer({ id: "layer1", type: "video", zIndex: 0, color: "#0d6efd", opacity: 0.5 });
	addLayer({ id: "layer2", type: "video", zIndex: 1, color: "#20c997", opacity: 0.5 });

	const renderEditor = () => {
		const layers = getLayersSortedByZIndex();

		if (layerPanel) {
			layerPanel.textContent = "";
			layerPanel.append(
				createLayerPanel(
					layers,
					(layerId) => {
						moveLayerUp(layerId);
						renderEditor();
					},
					(layerId) => {
						moveLayerDown(layerId);
						renderEditor();
					}
				)
			);
		}

		if (preview) {
			preview.textContent = "";
			const previewWindow = createPreviewWindow();
			preview.append(previewWindow.root);

			const compositor = createCompositor();
			layers.forEach((layer) => addLayerToComposite(compositor, layer));

			const ctx = previewWindow.canvas.getContext("2d");
			if (ctx) {
				renderCompositeFrame(
					compositor,
					ctx,
					previewWindow.canvas.width,
					previewWindow.canvas.height
				);

				const frame = ctx.getImageData(
					0,
					0,
					previewWindow.canvas.width,
					previewWindow.canvas.height
				);
				const model = initBackgroundRemovalModel();
				const cutout = removeBackgroundFromFrame(model, frame);
				ctx.putImageData(cutout, 0, 0);

				if (!hasExportedInitialFrame) {
					void exportCurrentFrame(previewWindow.canvas);
					hasExportedInitialFrame = true;
				}
			}

			const maskEditor = createMaskEditor();
			preview.append(maskEditor);
		}
	};

	renderEditor();

	if (timeline) {
		timeline.textContent = "";
		timeline.append(createTimeline());
	}
}

bootEditor();
