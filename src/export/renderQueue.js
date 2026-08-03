import { renderProject } from "./exportEngine.js";
import { getProjectState } from "../state/projectState.js";

export async function processRenderQueue() {
	const state = getProjectState();

	for (const job of state.renderQueue) {
		if (job.status === "done") {
			continue;
		}

		job.status = "rendering";
		await renderProject(job.settings);
		job.status = "done";
	}
}
