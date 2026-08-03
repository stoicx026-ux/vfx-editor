import { openMaskEditor, saveMask } from "./maskEditor.js";

export function createLayerPanel(layers, onMoveLayerUp, onMoveLayerDown) {
	const root = document.createElement("div");

	const title = document.createElement("h2");
	title.className = "panel-title";
	title.textContent = "Layers";

	const list = document.createElement("ul");
	list.className = "layer-list";

	const orderedForPanel = [...layers].sort((a, b) => b.zIndex - a.zIndex);

	orderedForPanel.forEach((layer) => {
		list.append(renderLayer(layer, onMoveLayerUp, onMoveLayerDown));
	});

	root.append(title, list);
	return root;
}

function renderLayer(layer, onMoveLayerUp, onMoveLayerDown) {
	const item = document.createElement("li");
	item.className = "layer-item";

	const label = document.createElement("span");
	label.textContent = `${layer.id} (z:${layer.zIndex})`;

	const controls = document.createElement("div");
	controls.className = "layer-controls";

	const upButton = document.createElement("button");
	upButton.type = "button";
	upButton.className = "layer-control-btn";
	upButton.textContent = "⬆";
	upButton.onclick = () => onMoveLayerUp(layer.id);

	const downButton = document.createElement("button");
	downButton.type = "button";
	downButton.className = "layer-control-btn";
	downButton.textContent = "⬇";
	downButton.onclick = () => onMoveLayerDown(layer.id);

	const maskButton = document.createElement("button");
	maskButton.type = "button";
	maskButton.className = "layer-control-btn";
	maskButton.textContent = "Mask";
	maskButton.onclick = () => openMaskEditor(layer.id);

	const saveMaskButton = document.createElement("button");
	saveMaskButton.type = "button";
	saveMaskButton.className = "layer-control-btn";
	saveMaskButton.textContent = "Save Mask";
	saveMaskButton.onclick = () => saveMask();

	controls.append(upButton, downButton, maskButton, saveMaskButton);
	item.append(label, controls);

	return item;
}
