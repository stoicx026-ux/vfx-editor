import { getProjectState } from "../state/projectState.js";

export function renderTimeline(onTimelineChange) {
	const state = getProjectState();
	const container = document.getElementById("timeline");
	if (!container) {
		return;
	}

	container.innerHTML = "";

	const timelineWidth = 800;
	const frameToPx = timelineWidth / state.timeline.durationFrames;

	state.layers.forEach((layer) => {
		const block = document.createElement("div");
		block.classList.add("timeline-block");

		block.style.left = `${layer.startFrame * frameToPx}px`;
		block.style.width = `${(layer.endFrame - layer.startFrame) * frameToPx}px`;
		block.dataset.layerId = layer.id;

		block.addEventListener("mousedown", (event) => {
			if (event.target instanceof HTMLElement && event.target.classList.contains("resize-handle")) {
				return;
			}

			const startX = event.clientX;
			const initialStart = layer.startFrame;
			const initialDuration = layer.endFrame - layer.startFrame;

			function onMove(moveEvent) {
				const deltaPx = moveEvent.clientX - startX;
				const deltaFrames = Math.round(deltaPx / frameToPx);

				layer.startFrame = Math.max(0, initialStart + deltaFrames);
				layer.endFrame = layer.startFrame + initialDuration;

				renderTimeline(onTimelineChange);
				onTimelineChange?.();
			}

			function onUp() {
				window.removeEventListener("mousemove", onMove);
				window.removeEventListener("mouseup", onUp);
			}

			window.addEventListener("mousemove", onMove);
			window.addEventListener("mouseup", onUp);
		});

		const handle = document.createElement("div");
		handle.classList.add("resize-handle");

		handle.addEventListener("mousedown", (event) => {
			event.stopPropagation();

			const startX = event.clientX;
			const initialEnd = layer.endFrame;

			function onMove(moveEvent) {
				const deltaPx = moveEvent.clientX - startX;
				const deltaFrames = Math.round(deltaPx / frameToPx);

				layer.endFrame = Math.max(layer.startFrame + 1, initialEnd + deltaFrames);

				renderTimeline(onTimelineChange);
				onTimelineChange?.();
			}

			function onUp() {
				window.removeEventListener("mousemove", onMove);
				window.removeEventListener("mouseup", onUp);
			}

			window.addEventListener("mousemove", onMove);
			window.addEventListener("mouseup", onUp);
		});

		block.appendChild(handle);
		container.appendChild(block);
	});
}
