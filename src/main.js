import { createMaskEditor } from "./ui/maskEditor.js";
import { createLayerPanel } from "./ui/layerPanel.js";

function bootEditor() {
	const layerPanel = document.getElementById("layer-panel");
	const preview = document.getElementById("preview-window");

	if (layerPanel) {
		layerPanel.textContent = "";
		layerPanel.append(createLayerPanel());
	}

	if (preview) {
		preview.textContent = "";
		preview.append(createMaskEditor());
	}
}

bootEditor();
