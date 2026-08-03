export function createLayerPanel(layers, onMoveLayerUp, onMoveLayerDown) {
	const root = document.createElement("div");

	const title = document.createElement("h2");
	title.className = "panel-title";
	title.textContent = "Layers";

	const list = document.createElement("ul");
	list.className = "layer-list";

	const orderedForPanel = [...layers].sort((a, b) => b.zIndex - a.zIndex);

	orderedForPanel.forEach((layer) => {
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
		upButton.addEventListener("click", () => onMoveLayerUp(layer.id));

		const downButton = document.createElement("button");
		downButton.type = "button";
		downButton.className = "layer-control-btn";
		downButton.textContent = "⬇";
		downButton.addEventListener("click", () => onMoveLayerDown(layer.id));

		controls.append(upButton, downButton);
		item.append(label, controls);
		list.append(item);
	});

	root.append(title, list);
	return root;
}
