import { createMaskEditor } from "./ui/maskEditor.js";

function bootEditor() {
	const preview = document.getElementById("preview-window");
	if (preview) {
		preview.textContent = "";
		preview.append(createMaskEditor());
	}
}

bootEditor();
