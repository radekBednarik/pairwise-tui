import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	DEFAULT_SETTINGS,
	loadSettings,
	resolveAiModel,
	saveSettings,
} from "./store";

let dir: string;
const savedXdg = process.env.XDG_CONFIG_HOME;
const savedAppData = process.env.APPDATA;

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), "pairwise-settings-test-"));
	process.env.XDG_CONFIG_HOME = dir;
	process.env.APPDATA = dir;
});

afterEach(async () => {
	process.env.XDG_CONFIG_HOME = savedXdg;
	process.env.APPDATA = savedAppData;
	await rm(dir, { recursive: true, force: true });
});

async function writeConfig(raw: string): Promise<void> {
	await Bun.write(join(dir, "pairwise-tui", "config.json"), raw);
}

test("missing config file yields the defaults", async () => {
	const s = await loadSettings();
	expect(s.options).toEqual({
		order: 2,
		randomize: false,
		caseSensitive: false,
	});
	expect(s.outputConfig).toEqual({
		filePath: "./output_{timestamp}.txt",
		format: "txt",
	});
	expect(s.modelStorage).toEqual({
		storagePath: "./",
		fileTemplate: "model_{timestamp}",
	});
	expect(s.themeName).toBe("tokyonight-dark");
	expect(s.aiModel).toBe("claude-sonnet-5-6");
	expect(s.promptOnGenerate).toBe(false);
	expect(s.autoUpdate).toBe(true);
});

test("saved settings are read back unchanged", async () => {
	const settings = {
		options: { order: 3, randomize: true, caseSensitive: true },
		outputConfig: { filePath: "./cases.md", format: "md" as const },
		modelStorage: { storagePath: "/tmp", fileTemplate: "m_{timestamp}" },
		themeName: "tokyonight-storm",
		aiModel: "claude-opus-5-6" as const,
		promptOnGenerate: true,
		autoUpdate: false,
	};
	await saveSettings(settings);
	expect(await loadSettings()).toEqual(settings);
});

test("an unknown output format falls back to txt", async () => {
	await writeConfig(
		JSON.stringify({ outputConfig: { filePath: "./x.zip", format: "zip" } }),
	);
	const s = await loadSettings();
	expect(s.outputConfig.format).toBe("txt");
	expect(s.outputConfig.filePath).toBe("./x.zip");
});

test("a saved retired opus model is upgraded to its successor", async () => {
	await writeConfig(JSON.stringify({ aiModel: "claude-opus-5" }));
	expect((await loadSettings()).aiModel).toBe("claude-opus-5-6");
});

test("a saved retired sonnet model is upgraded to its successor", async () => {
	await writeConfig(JSON.stringify({ aiModel: "claude-sonnet-5" }));
	expect((await loadSettings()).aiModel).toBe("claude-sonnet-5-6");
});

test("saved opus 5.5 and sonnet 5.5 models are upgraded to 5.6", async () => {
	await writeConfig(JSON.stringify({ aiModel: "claude-opus-5-5" }));
	expect((await loadSettings()).aiModel).toBe("claude-opus-5-6");
	// Sonnet 5.6 is also the default, so only the Opus half above can tell a
	// carry-over from a reset.
	await writeConfig(JSON.stringify({ aiModel: "claude-sonnet-5-5" }));
	expect((await loadSettings()).aiModel).toBe("claude-sonnet-5-6");
});

test("a saved retired haiku model is upgraded to its successor", async () => {
	await writeConfig(JSON.stringify({ aiModel: "claude-haiku-4-5" }));
	expect((await loadSettings()).aiModel).toBe("claude-haiku-5-5");
});

test("a saved retired fable model is upgraded to its successor", async () => {
	await writeConfig(JSON.stringify({ aiModel: "claude-fable-5-1" }));
	expect((await loadSettings()).aiModel).toBe("claude-fable-5-2");
});

test("a saved fable 5.2 model is read back unchanged", async () => {
	await writeConfig(JSON.stringify({ aiModel: "claude-fable-5-2" }));
	expect((await loadSettings()).aiModel).toBe("claude-fable-5-2");
});

test("a carried-over fable model is written back as its successor", async () => {
	await writeConfig(JSON.stringify({ aiModel: "claude-fable-5-1" }));
	await saveSettings(await loadSettings());

	const raw = await Bun.file(join(dir, "pairwise-tui", "config.json")).json();
	expect(raw.aiModel).toBe("claude-fable-5-2");
	expect((await loadSettings()).aiModel).toBe("claude-fable-5-2");
});

// A retired model can map to a model that was later retired too. The lookup
// must follow the chain to a model the app still offers, never stop on one
// it has dropped.
test("a retired model whose successor was also retired follows the chain", () => {
	const retired = {
		"model-a": "model-b",
		"model-b": "claude-opus-5-6",
	};
	expect(resolveAiModel("model-a", "claude-sonnet-5-6", retired)).toBe(
		"claude-opus-5-6",
	);
});

test("a retired model that maps to a model no longer offered falls back to the default", () => {
	const retired = { "model-a": "model-gone" };
	expect(resolveAiModel("model-a", "claude-sonnet-5-6", retired)).toBe(
		"claude-sonnet-5-6",
	);
});

test("a cycle in the retired-model map falls back to the default", () => {
	const retired = { "model-a": "model-b", "model-b": "model-a" };
	expect(resolveAiModel("model-a", "claude-sonnet-5-6", retired)).toBe(
		"claude-sonnet-5-6",
	);
});

test("a saved haiku 5.5 model is read back unchanged", async () => {
	await writeConfig(JSON.stringify({ aiModel: "claude-haiku-5-5" }));
	expect((await loadSettings()).aiModel).toBe("claude-haiku-5-5");
});

test("an unknown ai model falls back to the default model", async () => {
	await writeConfig(JSON.stringify({ aiModel: "gpt-9" }));
	expect((await loadSettings()).aiModel).toBe("claude-sonnet-5-6");
});

test("a combination order outside 1-6 falls back to 2", async () => {
	await writeConfig(JSON.stringify({ options: { order: 99 } }));
	expect((await loadSettings()).options.order).toBe(2);
});

test("a non-numeric combination order falls back to 2", async () => {
	await writeConfig(JSON.stringify({ options: { order: "three" } }));
	expect((await loadSettings()).options.order).toBe(2);
});

test("non-boolean toggles fall back to false", async () => {
	await writeConfig(
		JSON.stringify({ options: { randomize: "yes", caseSensitive: 1 } }),
	);
	const s = await loadSettings();
	expect(s.options.randomize).toBe(false);
	expect(s.options.caseSensitive).toBe(false);
});

test("a non-boolean promptOnGenerate falls back to false", async () => {
	await writeConfig(JSON.stringify({ promptOnGenerate: "yes" }));
	expect((await loadSettings()).promptOnGenerate).toBe(false);
});

test("sections that are not objects fall back to the defaults", async () => {
	await writeConfig(
		JSON.stringify({ options: "nope", outputConfig: 42, modelStorage: null }),
	);
	const s = await loadSettings();
	expect(s.options).toEqual({
		order: 2,
		randomize: false,
		caseSensitive: false,
	});
	expect(s.outputConfig).toEqual({
		filePath: "./output_{timestamp}.txt",
		format: "txt",
	});
	expect(s.modelStorage).toEqual({
		storagePath: "./",
		fileTemplate: "model_{timestamp}",
	});
});

test("non-string paths and theme name fall back to the defaults", async () => {
	await writeConfig(
		JSON.stringify({
			themeName: 7,
			outputConfig: { filePath: [] },
			modelStorage: { storagePath: {}, fileTemplate: false },
		}),
	);
	const s = await loadSettings();
	expect(s.themeName).toBe("tokyonight-dark");
	expect(s.outputConfig.filePath).toBe("./output_{timestamp}.txt");
	expect(s.modelStorage).toEqual({
		storagePath: "./",
		fileTemplate: "model_{timestamp}",
	});
});

test("a JSON document that is not an object yields the defaults", async () => {
	await writeConfig('"just a string"');
	expect((await loadSettings()).themeName).toBe("tokyonight-dark");
});

test("a theme name that no theme uses falls back to the default theme", async () => {
	await writeConfig(JSON.stringify({ themeName: "solarized-banana" }));
	expect((await loadSettings()).themeName).toBe("tokyonight-dark");
});

test("a format name inherited from Object.prototype falls back to txt", async () => {
	await writeConfig(JSON.stringify({ outputConfig: { format: "toString" } }));
	expect((await loadSettings()).outputConfig.format).toBe("txt");
});

test("automatic updates are on by default", () => {
	expect(DEFAULT_SETTINGS.autoUpdate).toBe(true);
});

test("a config file from before the update feature loads autoUpdate on", async () => {
	await writeConfig(JSON.stringify({ themeName: "tokyonight-storm" }));
	expect((await loadSettings()).autoUpdate).toBe(true);
});

test("autoUpdate off is kept", async () => {
	await writeConfig(JSON.stringify({ autoUpdate: false }));
	expect((await loadSettings()).autoUpdate).toBe(false);
});

test("a non-boolean autoUpdate falls back to on", async () => {
	for (const bad of ["no", 0, null, "false", {}]) {
		await writeConfig(JSON.stringify({ autoUpdate: bad }));
		expect((await loadSettings()).autoUpdate).toBe(true);
	}
});
