import { getProjectState } from "../state/projectState.js";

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
