import { getProjectState, normalizeZIndices } from "../state/projectState.js";
import { setActiveLayer } from "./transformOverlay.js";

export function renderLayerPanel(onLayersReordered) {
	const state = getProjectState();
	const container = document.getElementById("layer-panel");
	if (!container) {
		return;
	}

	container.innerHTML = "";

	const sortedLayers = [...state.layers].sort((a, b) => a.zIndex - b.zIndex);

	sortedLayers.forEach((layer) => {
		const div = document.createElement("div");
		div.classList.add("layer-item");
		div.draggable = true;
		div.dataset.layerId = layer.id;

		const label = document.createElement("span");
		label.textContent = `${layer.type.toUpperCase()} - ${layer.id}`;

		const controls = document.createElement("div");
		controls.className = "layer-controls";

		const selectButton = document.createElement("button");
		selectButton.type = "button";
		selectButton.className = "layer-control-btn";
		selectButton.textContent = "Select";
		selectButton.onclick = (event) => {
			event.stopPropagation();
			setActiveLayer(layer.id);
		};

		const eyeButton = document.createElement("button");
		eyeButton.type = "button";
		eyeButton.className = "layer-control-btn";
		eyeButton.textContent = layer.visible ? "👁️" : "🚫";
		eyeButton.onclick = (event) => {
			event.stopPropagation();
			layer.visible = !layer.visible;
			renderLayerPanel(onLayersReordered);
			onLayersReordered?.();
		};

		const soloButton = document.createElement("button");
		soloButton.type = "button";
		soloButton.className = "layer-control-btn";
		soloButton.textContent = layer.solo ? "S" : "•";
		soloButton.title = "Solo Layer";
		soloButton.onclick = (event) => {
			event.stopPropagation();
			layer.solo = !layer.solo;
			renderLayerPanel(onLayersReordered);
			onLayersReordered?.();
		};

		controls.append(selectButton, eyeButton, soloButton);
		div.append(label, controls);

		div.addEventListener("dragstart", (event) => {
			event.dataTransfer?.setData("layerId", layer.id);
			div.classList.add("dragging");
		});

		div.addEventListener("dragend", () => {
			div.classList.remove("dragging");
		});

		div.addEventListener("dragover", (event) => {
			event.preventDefault();
			div.classList.add("drag-over");
		});

		div.addEventListener("dragleave", () => {
			div.classList.remove("drag-over");
		});

		div.addEventListener("drop", (event) => {
			event.preventDefault();
			div.classList.remove("drag-over");

			const draggedId = event.dataTransfer?.getData("layerId");
			const targetId = layer.id;
			if (!draggedId) {
				return;
			}

			reorderLayers(draggedId, targetId);
			renderLayerPanel(onLayersReordered);
			onLayersReordered?.();
		});

		container.appendChild(div);
	});
}

function reorderLayers(draggedId, targetId) {
	const state = getProjectState();

	const dragged = state.layers.find((layer) => layer.id === draggedId);
	const target = state.layers.find((layer) => layer.id === targetId);

	if (!dragged || !target) {
		return;
	}

	const temp = dragged.zIndex;
	dragged.zIndex = target.zIndex;
	target.zIndex = temp;

	normalizeZIndices();
}
