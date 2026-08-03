import { getProjectState } from "../state/projectState.js";
import { addKeyframe } from "../engine/keyframes.js";

export function createTransformControls(layerId, onChange) {
	const state = getProjectState();
	const layer = state.layers.find((candidate) => candidate.id === layerId);
	if (!layer) {
		return;
	}

	const existing = document.querySelector(".transform-controls");
	if (existing) {
		existing.remove();
	}

	const container = document.createElement("div");
	container.classList.add("transform-controls");

	const xInput = document.createElement("input");
	xInput.type = "number";
	xInput.value = layer.transform.x;
	xInput.oninput = () => {
		layer.transform.x = Number(xInput.value);
		onChange?.();
	};

	const yInput = document.createElement("input");
	yInput.type = "number";
	yInput.value = layer.transform.y;
	yInput.oninput = () => {
		layer.transform.y = Number(yInput.value);
		onChange?.();
	};

	const scaleInput = document.createElement("input");
	scaleInput.type = "number";
	scaleInput.step = "0.1";
	scaleInput.value = layer.transform.scale;
	scaleInput.oninput = () => {
		layer.transform.scale = Number(scaleInput.value);
		onChange?.();
	};

	const rotationInput = document.createElement("input");
	rotationInput.type = "number";
	rotationInput.value = layer.transform.rotation;
	rotationInput.oninput = () => {
		layer.transform.rotation = Number(rotationInput.value);
		onChange?.();
	};

	container.appendChild(makeLabel("X", xInput));
	container.appendChild(makeLabel("Y", yInput));
	container.appendChild(makeLabel("Scale", scaleInput));
	container.appendChild(makeLabel("Rotation", rotationInput));
	container.appendChild(
		addKeyframeButton(layer, "position", (currentLayer) => ({
			x: currentLayer.transform.x,
			y: currentLayer.transform.y,
		}))
	);
	container.appendChild(
		addKeyframeButton(layer, "scale", (currentLayer) => ({
			value: currentLayer.transform.scale,
		}))
	);
	container.appendChild(
		addKeyframeButton(layer, "rotation", (currentLayer) => ({
			value: currentLayer.transform.rotation,
		}))
	);
	container.appendChild(
		addKeyframeButton(layer, "opacity", (currentLayer) => ({
			value: currentLayer.opacity,
		}))
	);
	container.appendChild(addEasingButtons(layer, "position"));
	container.appendChild(addEasingButtons(layer, "scale"));
	container.appendChild(addEasingButtons(layer, "rotation"));
	container.appendChild(addEasingButtons(layer, "opacity"));

	document.body.appendChild(container);
}

function makeLabel(text, input) {
	const wrapper = document.createElement("div");
	const label = document.createElement("span");
	label.textContent = text;
	wrapper.appendChild(label);
	wrapper.appendChild(input);
	return wrapper;
}

function addKeyframeButton(layer, property, getValueFn) {
	const button = document.createElement("button");
	button.textContent = `Add ${property} keyframe`;

	button.onclick = () => {
		const frame = getProjectState().timeline.currentFrame;
		const value = getValueFn(layer);
		addKeyframe(layer, property, frame, value);
	};

	return button;
}

function addEasingButtons(layer, property) {
	const container = document.createElement("div");
	container.classList.add("easing-controls");

	["linear", "easeIn", "easeOut", "easeInOut"].forEach((type) => {
		const button = document.createElement("button");
		button.textContent = type;

		button.onclick = () => {
			const frame = getProjectState().timeline.currentFrame;
			const keyframe = layer.keyframes[property].find(
				(candidate) => candidate.frame === frame
			);
			if (keyframe) {
				keyframe.easing = type;
			}
		};

		container.appendChild(button);
	});

	return container;
}
