export function createTimeline() {
	const root = document.createElement("div");

	const title = document.createElement("h2");
	title.className = "panel-title";
	title.textContent = "Timeline";

	const ruler = document.createElement("div");
	ruler.className = "timeline-ruler";

	for (let i = 0; i <= 10; i += 1) {
		const tick = document.createElement("span");
		tick.className = "timeline-tick";
		tick.textContent = `${i}s`;
		ruler.append(tick);
	}

	root.append(title, ruler);
	return root;
}
