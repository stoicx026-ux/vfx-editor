import { generateWaveform } from "./waveformGenerator.js";

export async function loadAudioFile(file) {
	const audioCtx = new AudioContext();
	const arrayBuffer = await file.arrayBuffer();
	const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

	const waveform = generateWaveform(audioBuffer);

	return { audioBuffer, waveform };
}
