export function createMaskEditor() {
	const container = document.createElement("div");
	container.className = "mask-editor";

	const title = document.createElement("h2");
	title.className = "panel-title";
	title.textContent = "Mask Editor";

	const canvas = document.createElement("canvas");
	canvas.width = 640;
	canvas.height = 360;
	canvas.className = "mask-canvas";

	container.append(title, canvas);
	return container;
}
