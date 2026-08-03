import { createEmptyMask, paintMaskCircle } from "../engine/maskProcessor.js";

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

	const ctx = canvas.getContext("2d");
	const mask = createEmptyMask(canvas.width, canvas.height);
	let isPainting = false;

	function drawMask() {
		if (!ctx) {
			return;
		}

		const image = ctx.createImageData(mask.width, mask.height);
		for (let i = 0; i < mask.data.length; i += 1) {
			const alpha = mask.data[i];
			const p = i * 4;
			image.data[p] = 18;
			image.data[p + 1] = 167;
			image.data[p + 2] = 255;
			image.data[p + 3] = alpha;
		}
		ctx.putImageData(image, 0, 0);
	}

	function paintFromEvent(event) {
		const rect = canvas.getBoundingClientRect();
		const x = Math.round(((event.clientX - rect.left) / rect.width) * canvas.width);
		const y = Math.round(((event.clientY - rect.top) / rect.height) * canvas.height);
		paintMaskCircle(mask, x, y, 10, 170);
		drawMask();
	}

	canvas.addEventListener("pointerdown", (event) => {
		isPainting = true;
		paintFromEvent(event);
	});

	canvas.addEventListener("pointermove", (event) => {
		if (!isPainting) {
			return;
		}
		paintFromEvent(event);
	});

	window.addEventListener("pointerup", () => {
		isPainting = false;
	});

	drawMask();

	container.append(title, canvas);
	return container;
}
