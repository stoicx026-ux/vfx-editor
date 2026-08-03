import {
	addLayerGroup,
	addLayerToGroup,
	getProjectState,
	normalizeZIndices,
} from "../state/projectState.js";
import { setActiveLayer } from "./transformOverlay.js";

export function renderLayerPanel(onLayersReordered) {
	const state = getProjectState();
	const container = document.getElementById("layer-panel");
	if (!container) {
		return;
	}

	container.innerHTML = "";

	const sortedLayers = [...state.layers].sort((a, b) => a.zIndex - b.zIndex);
	const toolbar = document.createElement("div");
	toolbar.className = "layer-panel-toolbar";

	const addGroupButton = document.createElement("button");
	addGroupButton.type = "button";
	addGroupButton.className = "layer-control-btn";
	addGroupButton.textContent = "+ Group";
	addGroupButton.onclick = () => {
		addLayerGroup(`Group ${state.layerGroups.length + 1}`);
		renderLayerPanel(onLayersReordered);
		onLayersReordered?.();
	};

	toolbar.appendChild(addGroupButton);
	container.appendChild(toolbar);

	state.layerGroups.forEach((group) => {
		const groupDiv = document.createElement("div");
		groupDiv.classList.add("layer-group");

		const header = document.createElement("div");
		header.classList.add("layer-group-header");

		const toggle = document.createElement("button");
		toggle.type = "button";
		toggle.className = "layer-control-btn";
		toggle.textContent = group.expanded ? "▼" : "▶";
		toggle.onclick = () => {
			group.expanded = !group.expanded;
			renderLayerPanel(onLayersReordered);
		};

		const title = document.createElement("span");
		title.textContent = group.name;

		const groupVisible = document.createElement("button");
		groupVisible.type = "button";
		groupVisible.className = "layer-control-btn";
		groupVisible.textContent = group.visible ? "👁️" : "🚫";
		groupVisible.onclick = () => {
			group.visible = !group.visible;
			renderLayerPanel(onLayersReordered);
			onLayersReordered?.();
		};

		const groupSolo = document.createElement("button");
		groupSolo.type = "button";
		groupSolo.className = "layer-control-btn";
		groupSolo.textContent = group.solo ? "S" : "•";
		groupSolo.onclick = () => {
			group.solo = !group.solo;
			renderLayerPanel(onLayersReordered);
			onLayersReordered?.();
		};

		header.append(toggle, title, groupVisible, groupSolo);
		groupDiv.appendChild(header);

		groupDiv.addEventListener("dragover", (event) => {
			event.preventDefault();
			groupDiv.classList.add("drag-over");
		});

		groupDiv.addEventListener("dragleave", () => {
			groupDiv.classList.remove("drag-over");
		});

		groupDiv.addEventListener("drop", (event) => {
			event.preventDefault();
			groupDiv.classList.remove("drag-over");
			const draggedId = event.dataTransfer?.getData("layerId");
			if (!draggedId) {
				return;
			}

			addLayerToGroup(draggedId, group.id);
			renderLayerPanel(onLayersReordered);
			onLayersReordered?.();
		});

		if (group.expanded) {
			const list = document.createElement("div");
			list.classList.add("layer-group-list");
			group.layers
				.map((layerId) => state.layers.find((layer) => layer.id === layerId))
				.filter(Boolean)
				.forEach((layer) => {
					list.appendChild(createLayerItem(layer, onLayersReordered));
				});
			groupDiv.appendChild(list);
		}

		container.appendChild(groupDiv);
	});

	const ungrouped = sortedLayers.filter((layer) => !layer.groupId);
	ungrouped.forEach((layer) => {
		container.appendChild(createLayerItem(layer, onLayersReordered));
	});
}

function createLayerItem(layer, onLayersReordered) {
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

	return div;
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
