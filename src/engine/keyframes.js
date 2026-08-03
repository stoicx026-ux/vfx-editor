import { EASING } from "./easing.js";

export function addKeyframe(layer, property, frame, value) {
	layer.keyframes[property].push({ frame, easing: "linear", ...value });
	layer.keyframes[property].sort((a, b) => a.frame - b.frame);
}

export function removeKeyframe(layer, property, frame) {
	layer.keyframes[property] = layer.keyframes[property].filter(
		(keyframe) => keyframe.frame !== frame
	);
}

export function getInterpolatedValue(layer, property, frame) {
	const keyframes = layer.keyframes[property];
	if (keyframes.length === 0) {
		return null;
	}

	if (frame <= keyframes[0].frame) {
		return keyframes[0];
	}

	if (frame >= keyframes[keyframes.length - 1].frame) {
		return keyframes[keyframes.length - 1];
	}

	for (let i = 0; i < keyframes.length - 1; i += 1) {
		const kf1 = keyframes[i];
		const kf2 = keyframes[i + 1];

		if (frame >= kf1.frame && frame <= kf2.frame) {
			let t = (frame - kf1.frame) / (kf2.frame - kf1.frame);

			const easingFn = EASING[kf2.easing || "linear"] || EASING.linear;
			t = easingFn(t);

			if (property === "position") {
				return {
					x: kf1.x + (kf2.x - kf1.x) * t,
					y: kf1.y + (kf2.y - kf1.y) * t,
				};
			}

			return {
				value: kf1.value + (kf2.value - kf1.value) * t,
			};
		}
	}

	return null;
}

export function addVolumeKeyframe(track, frame, value) {
	track.volumeKeyframes.push({ frame, value });
	track.volumeKeyframes.sort((a, b) => a.frame - b.frame);
}

export function getVolumeAtFrame(track, frame) {
	const keyframes = track.volumeKeyframes;
	if (keyframes.length === 0) {
		return track.volume;
	}

	if (frame <= keyframes[0].frame) {
		return keyframes[0].value;
	}

	if (frame >= keyframes[keyframes.length - 1].frame) {
		return keyframes[keyframes.length - 1].value;
	}

	for (let i = 0; i < keyframes.length - 1; i += 1) {
		const k1 = keyframes[i];
		const k2 = keyframes[i + 1];

		if (frame >= k1.frame && frame <= k2.frame) {
			const t = (frame - k1.frame) / (k2.frame - k1.frame);
			return k1.value + (k2.value - k1.value) * t;
		}
	}

	return track.volume;
}
