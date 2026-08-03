export function createLayerPanel() {
	const root = document.createElement("div");

	const title = document.createElement("h2");
	title.className = "panel-title";
	title.textContent = "Layers";

	const list = document.createElement("ul");
	list.className = "layer-list";

	const baseItem = document.createElement("li");
	baseItem.className = "layer-item";
	baseItem.textContent = "Base Video";

	list.append(baseItem);
	root.append(title, list);
	return root;
}
