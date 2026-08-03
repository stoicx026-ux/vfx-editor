import { getProjectState } from "../state/projectState.js";

let activeLayer = null;
let overlayCanvas;
let overlayCtx;
let onTransformChange = null;

let dragging = false;
let dragMode = null;

export function initTransformOverlay() {
	overlayCanvas = document.getElementById("transform-overlay");
	if (!overlayCanvas) {
		return;
	}

	overlayCtx = overlayCanvas.getContext("2d");
	if (!overlayCtx) {
		return;
	}

	overlayCanvas.width = 1280;
	overlayCanvas.height = 720;

	overlayCanvas.addEventListener("mousedown", onMouseDown);
	overlayCanvas.addEventListener("mousemove", onMouseMove);
	overlayCanvas.addEventListener("mouseup", onMouseUp);
	overlayCanvas.addEventListener("mouseleave", onMouseUp);
}

export function setActiveLayer(layerId) {
	const state = getProjectState();
	activeLayer = state.layers.find((layer) => layer.id === layerId) || null;

	if (overlayCanvas) {
		overlayCanvas.classList.toggle("active", Boolean(activeLayer));
	}

	drawOverlay();
}

export function redrawTransformOverlay() {
	drawOverlay();
}

export function setTransformOverlayChangeHandler(handler) {
	onTransformChange = handler;
}

function drawOverlay() {
	if (!overlayCanvas || !overlayCtx) {
		return;
	}

	const snap = getProjectState().snapSettings;

	overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

	if (snap.showGuides) {
		drawAlignmentGuides();
	}

	if (!activeLayer) {
		return;
	}

	const { x, y, scale, rotation } = activeLayer.transform;

	overlayCtx.save();
	overlayCtx.translate(x, y);
	overlayCtx.rotate((rotation * Math.PI) / 180);
	overlayCtx.scale(scale, scale);

	overlayCtx.strokeStyle = "yellow";
	overlayCtx.lineWidth = 2;
	overlayCtx.strokeRect(0, 0, 200, 200);

	overlayCtx.fillStyle = "red";
	overlayCtx.fillRect(190, 190, 10, 10);

	overlayCtx.fillStyle = "blue";
	overlayCtx.beginPath();
	overlayCtx.arc(100, -30, 10, 0, Math.PI * 2);
	overlayCtx.fill();

	overlayCtx.restore();
}

function onMouseDown(event) {
	if (!activeLayer || !overlayCanvas) {
		return;
	}

	const { x, y, scale } = activeLayer.transform;
	const rect = overlayCanvas.getBoundingClientRect();
	const mx = ((event.clientX - rect.left) / rect.width) * overlayCanvas.width;
	const my = ((event.clientY - rect.top) / rect.height) * overlayCanvas.height;

	const lx = mx - x;
	const ly = my - y;

	if (lx > 190 * scale && lx < 200 * scale && ly > 190 * scale && ly < 200 * scale) {
		dragMode = "scale";
		dragging = true;
		return;
	}

	const dx = lx - 100 * scale;
	const dy = ly + 30 * scale;
	if (Math.sqrt(dx * dx + dy * dy) < 20) {
		dragMode = "rotate";
		dragging = true;
		return;
	}

	dragMode = "move";
	dragging = true;
}

function onMouseMove(event) {
	if (!dragging || !activeLayer || !overlayCanvas) {
		return;
	}

	const rect = overlayCanvas.getBoundingClientRect();
	const mx = ((event.clientX - rect.left) / rect.width) * overlayCanvas.width;
	const my = ((event.clientY - rect.top) / rect.height) * overlayCanvas.height;

	if (dragMode === "move") {
		let newX = mx;
		let newY = my;

		const snap = getProjectState().snapSettings;

		if (snap.enabled) {
			newX = Math.round(newX / snap.gridSize) * snap.gridSize;
			newY = Math.round(newY / snap.gridSize) * snap.gridSize;
		}

		activeLayer.transform.x = newX;
		activeLayer.transform.y = newY;
	}

	if (dragMode === "scale") {
		const dx = mx - activeLayer.transform.x;
		activeLayer.transform.scale = Math.max(0.1, dx / 200);
	}

	if (dragMode === "rotate") {
		const dx = mx - activeLayer.transform.x - 100;
		const dy = my - activeLayer.transform.y + 30;
		activeLayer.transform.rotation = (Math.atan2(dy, dx) * 180) / Math.PI;
	}

	onTransformChange?.();
	drawOverlay();
}

function onMouseUp() {
	dragging = false;
	dragMode = null;
}

function drawAlignmentGuides() {
	if (!overlayCanvas || !overlayCtx) {
		return;
	}

	const w = overlayCanvas.width;
	const h = overlayCanvas.height;

	overlayCtx.strokeStyle = "rgba(255,255,255,0.3)";
	overlayCtx.lineWidth = 1;

	overlayCtx.beginPath();
	overlayCtx.moveTo(w / 2, 0);
	overlayCtx.lineTo(w / 2, h);
	overlayCtx.stroke();

	overlayCtx.beginPath();
	overlayCtx.moveTo(0, h / 2);
	overlayCtx.lineTo(w, h / 2);
	overlayCtx.stroke();
}
