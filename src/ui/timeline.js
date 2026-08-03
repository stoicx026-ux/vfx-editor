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
		renderKeyframes(layer);
	});
}

export function renderAudioTimeline(onTimelineChange) {
	const state = getProjectState();
	const container = document.getElementById("audio-timeline");
	if (!container) {
		return;
	}

	container.innerHTML = "";

	const timelineWidth = 800;
	const frameToPx = timelineWidth / state.timeline.durationFrames;

	state.audioTracks.forEach((track) => {
		const block = document.createElement("div");
		block.classList.add("audio-block");

		const blockWidth = (track.endFrame - track.startFrame) * frameToPx;

		block.style.left = `${track.startFrame * frameToPx}px`;
		block.style.width = `${blockWidth}px`;
		block.dataset.trackId = track.id;

		const blockCanvas = document.createElement("canvas");
		blockCanvas.width = Math.max(1, Math.round(blockWidth));
		blockCanvas.height = 30;

		const blockCtx = blockCanvas.getContext("2d");
		if (blockCtx) {
			drawWaveform(blockCtx, track, blockCanvas.width, blockCanvas.height);
		}

		block.appendChild(blockCanvas);

		block.addEventListener("mousedown", (event) => {
			if (event.target instanceof HTMLElement && event.target.classList.contains("audio-resize")) {
				return;
			}

			const startX = event.clientX;
			const initialStart = track.startFrame;
			const initialDuration = track.endFrame - track.startFrame;

			function onMove(moveEvent) {
				const deltaPx = moveEvent.clientX - startX;
				const deltaFrames = Math.round(deltaPx / frameToPx);

				track.startFrame = Math.max(0, initialStart + deltaFrames);
				track.endFrame = track.startFrame + initialDuration;

				renderAudioTimeline(onTimelineChange);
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
		handle.classList.add("audio-resize");

		handle.addEventListener("mousedown", (event) => {
			event.stopPropagation();

			const startX = event.clientX;
			const initialEnd = track.endFrame;

			function onMove(moveEvent) {
				const deltaPx = moveEvent.clientX - startX;
				const deltaFrames = Math.round(deltaPx / frameToPx);

				track.endFrame = Math.max(track.startFrame + 1, initialEnd + deltaFrames);

				renderAudioTimeline(onTimelineChange);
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

function drawWaveform(ctx, track, width, height) {
	const waveform = track.waveform;
	if (!waveform) {
		return;
	}

	ctx.strokeStyle = "#88aaff";
	ctx.lineWidth = 1;

	ctx.beginPath();

	for (let i = 0; i < waveform.length; i += 1) {
		const x = (i / waveform.length) * width;
		const y = height / 2 - waveform[i] * (height / 2);

		if (i === 0) {
			ctx.moveTo(x, y);
		} else {
			ctx.lineTo(x, y);
		}
	}

	ctx.stroke();
}

function renderKeyframes(layer) {
	const container = document.getElementById("timeline");
	if (!container) {
		return;
	}

	const props = ["position", "scale", "rotation", "opacity"];
	const frameToPx = 800 / getProjectState().timeline.durationFrames;

	props.forEach((property) => {
		layer.keyframes[property].forEach((keyframe) => {
			const dot = document.createElement("div");
			dot.classList.add("keyframe-dot");
			dot.style.left = `${keyframe.frame * frameToPx}px`;
			container.appendChild(dot);
		});
	});
}
