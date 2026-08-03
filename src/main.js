import { createMaskEditor } from "./ui/maskEditor.js";
import { createLayerPanel } from "./ui/layerPanel.js";
import { createTimeline } from "./ui/timeline.js";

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
		preview.append(createMaskEditor());
	}

	if (timeline) {
		timeline.textContent = "";
		timeline.append(createTimeline());
	}
}

bootEditor();
