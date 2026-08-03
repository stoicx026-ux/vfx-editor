export function createEmptyMask(width, height) {
	return {
		width,
		height,
		data: new Uint8ClampedArray(width * height),
	};
}

export function paintMaskCircle(mask, x, y, radius, value = 255) {
	for (let py = y - radius; py <= y + radius; py += 1) {
		for (let px = x - radius; px <= x + radius; px += 1) {
			if (px < 0 || py < 0 || px >= mask.width || py >= mask.height) {
				continue;
			}

			const dx = px - x;
			const dy = py - y;
			if (dx * dx + dy * dy > radius * radius) {
				continue;
			}

			const idx = py * mask.width + px;
			mask.data[idx] = value;
		}
	}
}
