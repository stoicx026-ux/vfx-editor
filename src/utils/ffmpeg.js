export async function initFFmpeg() {
	return {
		ready: true,
		version: "mock-ffmpeg-0.1",
	};
}

export async function exportFramesToVideo(ffmpeg, frames, options = {}) {
	return {
		ffmpeg,
		frameCount: frames.length,
		format: options.format || "mp4",
		fileName: options.fileName || "output.mp4",
	};
}
