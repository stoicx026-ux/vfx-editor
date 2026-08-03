import { getProjectState } from "../state/projectState.js";
import { redrawTransformOverlay } from "./transformOverlay.js";

export function createSnapControls() {
	const existing = document.querySelector(".snap-controls");
	if (existing) {
		existing.remove();
	}

	const snap = getProjectState().snapSettings;

	const container = document.createElement("div");
	container.classList.add("snap-controls");

	const toggle = document.createElement("button");
	toggle.textContent = snap.enabled ? "Snap: ON" : "Snap: OFF";
	toggle.onclick = () => {
		snap.enabled = !snap.enabled;
		toggle.textContent = snap.enabled ? "Snap: ON" : "Snap: OFF";
		redrawTransformOverlay();
	};

	const guideToggle = document.createElement("button");
	guideToggle.textContent = snap.showGuides ? "Guides: ON" : "Guides: OFF";
	guideToggle.onclick = () => {
		snap.showGuides = !snap.showGuides;
		guideToggle.textContent = snap.showGuides ? "Guides: ON" : "Guides: OFF";
		redrawTransformOverlay();
	};

	container.appendChild(toggle);
	container.appendChild(guideToggle);

	document.body.appendChild(container);
}
