const state = {
	projectName: "Untitled Project",
	layers: [],
	timeline: {
		fps: 30,
		currentFrame: 0,
		durationFrames: 300,
	},
};

export function getProjectState() {
	return state;
}

export function setProjectName(name) {
	state.projectName = name;
}

export function addLayer(layer) {
	state.layers.push(layer);
}
