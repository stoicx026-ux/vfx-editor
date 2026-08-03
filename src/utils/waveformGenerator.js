export function generateWaveform(audioBuffer, samples = 500) {
	const raw = audioBuffer.getChannelData(0);
	const blockSize = Math.floor(raw.length / samples);

	const waveform = [];

	for (let i = 0; i < samples; i += 1) {
		let sum = 0;
		for (let j = 0; j < blockSize; j += 1) {
			sum += Math.abs(raw[i * blockSize + j]);
		}
		waveform.push(sum / blockSize);
	}

	return waveform;
}
