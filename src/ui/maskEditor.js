import { applyMaskToLayer } from "../engine/maskProcessor.js";

let activeLayerId = null;
let isPainting = false;
let brushSize = 20;
let mode = "paint";

let maskCanvas;
let maskCtx;

export function openMaskEditor(layerId) {
	activeLayerId = layerId;
	isPainting = false;
	mode = "paint";

	if (maskCanvas) {
		maskCanvas.remove();
	}
	const existingControls = document.querySelector(".mask-controls");
	if (existingControls) {
		existingControls.remove();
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

	addMaskControls();

	maskCanvas.addEventListener("mousedown", () => {
		isPainting = true;
	});
	maskCanvas.addEventListener("mouseup", () => {
		isPainting = false;
	});
	maskCanvas.addEventListener("mouseleave", () => {
		isPainting = false;
	});

	maskCanvas.addEventListener("mousemove", paintStroke);
}

function paintStroke(event) {
	if (!isPainting || !maskCanvas || !maskCtx) {
		return;
	}

	const rect = maskCanvas.getBoundingClientRect();
	const x = event.clientX - rect.left;
	const y = event.clientY - rect.top;

	if (mode === "paint") {
		maskCtx.fillStyle = "rgba(255,255,255,1)";
	} else {
		maskCtx.fillStyle = "rgba(0,0,0,0)";
	}

	maskCtx.beginPath();
	maskCtx.arc(x, y, brushSize, 0, Math.PI * 2);
	maskCtx.fill();
}

function addMaskControls() {
	const controls = document.createElement("div");
	controls.classList.add("mask-controls");

	const sizeLabel = document.createElement("span");
	sizeLabel.textContent = "Brush Size";

	const sizeSlider = document.createElement("input");
	sizeSlider.type = "range";
	sizeSlider.min = "5";
	sizeSlider.max = "100";
	sizeSlider.value = String(brushSize);
	sizeSlider.oninput = () => {
		brushSize = Number(sizeSlider.value);
	};

	const paintButton = document.createElement("button");
	paintButton.textContent = "Paint";
	paintButton.onclick = () => {
		mode = "paint";
	};

	const eraseButton = document.createElement("button");
	eraseButton.textContent = "Erase";
	eraseButton.onclick = () => {
		mode = "erase";
	};

	const saveButton = document.createElement("button");
	saveButton.textContent = "Save Mask";
	saveButton.onclick = saveMask;

	controls.appendChild(sizeLabel);
	controls.appendChild(sizeSlider);
	controls.appendChild(paintButton);
	controls.appendChild(eraseButton);
	controls.appendChild(saveButton);

	document.body.appendChild(controls);
}

export function saveMask() {
	if (!activeLayerId || !maskCanvas) {
		return;
	}

	const maskData = maskCanvas.toDataURL("image/png");
	applyMaskToLayer(activeLayerId, maskData);

	maskCanvas.remove();
	const controls = document.querySelector(".mask-controls");
	if (controls) {
		controls.remove();
	}
	maskCanvas = null;
	maskCtx = null;
	activeLayerId = null;
}
