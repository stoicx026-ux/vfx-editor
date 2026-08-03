export function createPreviewWindow() {
	const root = document.createElement("div");
	root.className = "preview-window";

	const title = document.createElement("h2");
	title.className = "panel-title";
	title.textContent = "Compositing Preview";

	const canvas = document.createElement("canvas");
	canvas.width = 640;
	canvas.height = 360;
	canvas.className = "preview-canvas";

	root.append(title, canvas);
	return { root, canvas };
}
