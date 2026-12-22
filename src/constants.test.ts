import { expect, test } from "bun:test";
import {
	AI_MODELS,
	DEFAULT_AI_MODEL,
	nextOptionField,
	OPTION_FIELDS,
} from "./constants";
import { AI_MODEL_LABELS } from "./types";

test("Tab moves to the next options field and wraps to the first", () => {
	expect(nextOptionField("filepath")).toBe("format");
	expect(nextOptionField("none")).toBe("filepath");
});

test("the selectable AI models are Haiku 5.5, Sonnet 5.6, Opus 5.6 and Fable 5.2, in that order", () => {
	expect(AI_MODELS).toEqual([
		"claude-haiku-5-5",
		"claude-sonnet-5-6",
		"claude-opus-5-6",
		"claude-fable-5-2",
	]);
});

test("every selectable AI model has a display label", () => {
	expect(AI_MODEL_LABELS["claude-sonnet-5-6"]).toBe("Sonnet 5.6");
	expect(AI_MODEL_LABELS["claude-opus-5-6"]).toBe("Opus 5.6");
	expect(AI_MODEL_LABELS["claude-fable-5-2"]).toBe("Fable 5.2");
	for (const model of AI_MODELS) {
		expect(AI_MODEL_LABELS[model]).toBeTruthy();
	}
});

test("the default AI model is Sonnet 5.6", () => {
	expect(DEFAULT_AI_MODEL).toBe("claude-sonnet-5-6");
});

test("the update fields come after the AI model, before leaving the fields", () => {
	expect(OPTION_FIELDS.slice(-4)).toEqual([
		"aiModel",
		"autoUpdate",
		"checkUpdates",
		"none",
	]);
	expect(nextOptionField("aiModel")).toBe("autoUpdate");
	expect(nextOptionField("autoUpdate")).toBe("checkUpdates");
	expect(nextOptionField("checkUpdates")).toBe("none");
});
