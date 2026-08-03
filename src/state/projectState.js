const state = {
	projectName: "Untitled Project",
	layers: [],
	layerGroups: [],
	audioTracks: [],
	motionBlur: {
		enabled: true,
		samples: 8,
	},
	renderQueue: [],
	exportSettings: {
		resolution: { width: 1920, height: 1080 },
		fps: 30,
		preset: "1080p30",
	},
	snapSettings: {
		enabled: true,
		gridSize: 10,
		showGuides: true,
	},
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
	const zIndex =
		typeof layer.zIndex === "number" ? layer.zIndex : state.layers.length;
	state.layers.push({
		id: layer.id || `layer-${Date.now()}`,
		type: layer.type || "video",
		groupId: layer.groupId || null,
		zIndex,
		transform: layer.transform || { x: 0, y: 0, scale: 1, rotation: 0 },
		mask: layer.mask || null,
		backgroundRemoval: layer.backgroundRemoval || null,
		color: layer.color,
		opacity: layer.opacity || 1,
		startFrame: layer.startFrame || 0,
		endFrame: layer.endFrame || state.timeline.durationFrames,
		visible: layer.visible !== undefined ? layer.visible : true,
		solo: false,
		keyframes: {
			// { frame, x, y, easing }
			position: [],
			// { frame, value, easing }
			scale: [],
			// { frame, value, easing }
			rotation: [],
			// { frame, value, easing }
			opacity: [],
		},
	});
}

export function addLayerGroup(name) {
	state.layerGroups.push({
		id: `group-${Date.now()}`,
		name,
		layers: [],
		expanded: true,
		visible: true,
		solo: false,
		transform: { x: 0, y: 0, scale: 1, rotation: 0 },
	});
}

export function addLayerToGroup(layerId, groupId) {
	const group = state.layerGroups.find((candidate) => candidate.id === groupId);
	if (!group) {
		return;
	}

	if (!group.layers.includes(layerId)) {
		group.layers.push(layerId);
	}

	const layer = state.layers.find((candidate) => candidate.id === layerId);
	if (layer) {
		layer.groupId = groupId;
	}
}

export function addAudioTrack(track) {
	state.audioTracks.push({
		id: track.id || `audio-${Date.now()}`,
		buffer: track.buffer,
		startFrame: track.startFrame || 0,
		endFrame: track.endFrame || state.timeline.durationFrames,
		volume: track.volume || 1,
		volumeKeyframes: [],
		waveform: track.waveform || null,
	});
}

export function addToRenderQueue(settings) {
	state.renderQueue.push({
		id: `render-${Date.now()}`,
		settings,
		status: "pending",
	});
}

export function getLayersSortedByZIndex() {
	return [...state.layers].sort((a, b) => a.zIndex - b.zIndex);
}

export function normalizeZIndices() {
	const sorted = getLayersSortedByZIndex();
	sorted.forEach((layer, index) => {
		layer.zIndex = index;
	});
}

export function moveLayerUp(layerId) {
	const sorted = getLayersSortedByZIndex();
	const index = sorted.findIndex((layer) => layer.id === layerId);
	if (index === -1 || index === sorted.length - 1) {
		return;
	}

	const current = sorted[index];
	const next = sorted[index + 1];
	[current.zIndex, next.zIndex] = [next.zIndex, current.zIndex];

	normalizeZIndices();
}

export function moveLayerDown(layerId) {
	const sorted = getLayersSortedByZIndex();
	const index = sorted.findIndex((layer) => layer.id === layerId);
	if (index <= 0) {
		return;
	}

	const current = sorted[index];
	const previous = sorted[index - 1];
	[current.zIndex, previous.zIndex] = [previous.zIndex, current.zIndex];

	normalizeZIndices();
}
