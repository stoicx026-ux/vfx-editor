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

	if (layerPanel) {
		layerPanel.textContent = "";
		layerPanel.append(createLayerPanel());
	}

	if (preview) {
		preview.textContent = "";
		const previewWindow = createPreviewWindow();
		preview.append(previewWindow.root);

		const compositor = createCompositor();
		addLayerToComposite(compositor, { color: "#0d6efd", opacity: 0.5 });
		addLayerToComposite(compositor, { color: "#20c997", opacity: 0.5 });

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
		}

		const maskEditor = createMaskEditor();
		preview.append(maskEditor);

		void exportCurrentFrame(previewWindow.canvas);
	}

	if (timeline) {
		timeline.textContent = "";
		timeline.append(createTimeline());
	}
}

bootEditor();
