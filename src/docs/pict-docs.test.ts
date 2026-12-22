import { expect, test } from "bun:test";
import { DOC_CHAPTERS } from "./pict-docs";

const helpText = DOC_CHAPTERS.flatMap((chapter) => chapter.content).join("\n");

test("the in-app help lists the current AI models", () => {
	expect(helpText).toContain("Haiku 5.5 / Sonnet 5.6 / Opus 5.6 / Fable 5.2");
	expect(helpText).toMatch(/Fable 5\.2 +.*most capable/);
});

test("the in-app help names Opus 5.6 and Fable 5.2 in the data-retention note", () => {
	expect(helpText).toContain(
		"Opus 5.6 and Fable 5.2 require 30-day data retention",
	);
});

test("the in-app help no longer mentions retired models", () => {
	for (const retired of ["Fable 5.1", "Opus 5.5", "Sonnet 5.5"]) {
		expect(helpText).not.toContain(retired);
	}
});

test("the in-app help explains automatic updates and how to turn them off", () => {
	expect(helpText).toContain("Automatic updates  toggle On/Off (default On)");
	expect(helpText).toContain("Check for updates now");
	for (const choice of [
		"Update now",
		"Update on exit",
		"Not now",
		"Skip this version",
	]) {
		expect(helpText).toContain(choice);
	}
	expect(helpText).toContain("When Off, nothing is contacted.");
});
