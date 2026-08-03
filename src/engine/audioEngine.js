import { getProjectState } from "../state/projectState.js";

let audioCtx = null;
let activeSources = [];

export function initAudioEngine() {
	audioCtx = new AudioContext();
}

export function playFrameAudio() {
	const state = getProjectState();
	const frame = state.timeline.currentFrame;

	if (!audioCtx) {
		initAudioEngine();
	}

	stopAllAudio();

	state.audioTracks.forEach((track) => {
		if (frame < track.startFrame || frame > track.endFrame) {
			return;
		}

		const source = audioCtx.createBufferSource();
		source.buffer = track.buffer;

		const gainNode = audioCtx.createGain();
		gainNode.gain.value = track.volume;

		source.connect(gainNode).connect(audioCtx.destination);

		const frameOffsetSec = (frame - track.startFrame) / state.timeline.fps;

		source.start(0, frameOffsetSec);
		activeSources.push(source);
	});
}

export function stopAllAudio() {
	activeSources.forEach((source) => {
		try {
			source.stop();
		} catch {
			// Ignore stop errors for already-finished sources.
		}
	});
	activeSources = [];
}
