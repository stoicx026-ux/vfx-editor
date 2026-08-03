import { getProjectState } from "../state/projectState.js";
import { EXPORT_PRESETS } from "../export/presets.js";

export function createExportSettingsUI() {
	const state = getProjectState();

	const existing = document.querySelector(".export-settings");
	if (existing) {
		existing.remove();
	}

	const container = document.createElement("div");
	container.classList.add("export-settings");

	const label = document.createElement("span");
	label.textContent = "Export Preset";

	const select = document.createElement("select");

	Object.keys(EXPORT_PRESETS).forEach((key) => {
		const option = document.createElement("option");
		option.value = key;
		option.textContent = key;
		select.appendChild(option);
	});

	select.value = state.exportSettings.preset;

	select.onchange = () => {
		const preset = EXPORT_PRESETS[select.value];
		state.exportSettings.preset = select.value;
		state.exportSettings.resolution = {
			width: preset.width,
			height: preset.height,
		};
		state.exportSettings.fps = preset.fps;
	};

	container.appendChild(label);
	container.appendChild(select);

	document.body.appendChild(container);
}
