import { getProjectState } from "../state/projectState.js";
import { applyMaskToLayer } from "../engine/maskProcessor.js";

let activeLayerId = null;
let isPainting = false;
let maskCanvas;
let maskCtx;

export function openMaskEditor(layerId) {
	activeLayerId = layerId;

	// Accessing state here ensures the editor only opens after project state exists.
	void getProjectState();

	if (maskCanvas) {
		maskCanvas.remove();
	}

	maskCanvas = document.createElement("canvas");
	maskCanvas.width = 1280;
	maskCanvas.height = 720;
	maskCanvas.classList.add("mask-editor-canvas");

	maskCtx = maskCanvas.getContext("2d");
	if (!maskCtx) {
		return;
	}

	maskCtx.fillStyle = "rgba(0,0,0,0)";
	maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

	document.body.appendChild(maskCanvas);

	maskCanvas.addEventListener("mousedown", () => {
		isPainting = true;
	});
	maskCanvas.addEventListener("mouseup", () => {
		isPainting = false;
	});
	maskCanvas.addEventListener("mouseleave", () => {
		isPainting = false;
	});

	maskCanvas.addEventListener("mousemove", (event) => {
		if (!isPainting) {
			return;
		}

		const rect = maskCanvas.getBoundingClientRect();
		const x = event.clientX - rect.left;
		const y = event.clientY - rect.top;

		maskCtx.fillStyle = "rgba(255,255,255,1)";
		maskCtx.beginPath();
		maskCtx.arc(x, y, 20, 0, Math.PI * 2);
		maskCtx.fill();
	});
}

export function saveMask() {
	if (!activeLayerId || !maskCanvas) {
		return;
	}

	const maskData = maskCanvas.toDataURL("image/png");
	applyMaskToLayer(activeLayerId, maskData);

	maskCanvas.remove();
	maskCanvas = null;
	activeLayerId = null;
}
