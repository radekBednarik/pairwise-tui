# pairwise-tui

A keyboard-driven terminal UI for QA engineers and developers who want to generate pairwise and combinatorial test cases with [Microsoft PICT](https://github.com/microsoft/pict). Build PICT models, define constraints, generate high-coverage test suites, and export results on Linux or Windows.

[Live site](https://radekbednarik.github.io/pairwise-tui/) • [Releases](../../releases) • [PICT](https://github.com/microsoft/pict)

PICT-powered • Linux and Windows binaries • TXT / JSON / CSV / XLSX / MD export

![pairwise-tui screenshot](docs/readme-screenshot.png)

## Why use pairwise-tui?

- Generate pairwise and higher-order combinatorial test cases with Microsoft PICT
- Build and edit PICT-compatible models from a fast terminal UI
- Add constraints without leaving the keyboard
- Group parameters into sub-models with their own combination order for finer-grained coverage
- Export test cases to TXT, JSON, CSV, XLSX, or Markdown
- Use AI assistance to draft parameters and constraints faster

## Download & Run

Pre-built binaries for Linux and Windows are available on the [Releases page](../../releases) — no runtime required.

1. Download the binary for your platform from the latest release.
2. Run it: `./pairwise-tui.exe` on Windows or `./pairwise-tui` on Linux.

<details>
<summary>Windows SmartScreen warning</summary>

On first launch Windows may show "Windows protected your PC". This happens because the binary is not yet known to Microsoft's reputation system — it is not a malware detection.

To run the app:
1. Click **More info** in the SmartScreen dialog.
2. Click **Run anyway**.

Alternatively: right-click the `.exe` → **Properties** → check **Unblock** → **OK**, then run normally.
</details>

## Automatic updates

The app can update itself. This is **on by default**; turn it off in the **Options** tab under **Updates** (`Tab` to **Automatic updates**, `Enter` to toggle).

**What it does.** At startup, at most once every 24 hours, the app asks GitHub for this project's latest release. It reads the release information and nothing else: no account, no token, no usage data and no details about your machine are sent. With the setting off, the app contacts nothing unless you press **Check for updates now** in the Options tab.

**When a newer version exists** an overlay shows your version, the new version, the download size and the release notes. Nothing is downloaded until you choose:

| Choice | What happens |
|--------|--------------|
| **Update now** | Downloads with a progress display, verifies, replaces the app and restarts it in the same terminal. If you have unsaved work, you are asked first. |
| **Update on exit** | Downloads in the background while you keep working and replaces the app when you quit. If the app is closed abnormally, the update is finished the next time you start it. |
| **Not now** | Nothing is downloaded. You are asked again at the next start. |
| **Skip this version** | That version is not offered again. A later version is. |

**Verification.** Every release publishes a `SHA256SUMS.txt`. A download is installed only if it matches; otherwise it is discarded and your current version keeps running. Updates are fetched only from this project's GitHub releases, over HTTPS.

**The previous version is kept** next to the app as a single backup with `.old` added to its name (`pairwise-tui.old`, `pairwise-tui.exe.old`, `Pairwise-TUI-x86_64.AppImage.old`). To go back to it:

```bash
# Linux (use the .AppImage name for the AppImage)
mv pairwise-tui.old pairwise-tui
```

```powershell
# Windows: close the app first
Remove-Item pairwise-tui.exe
Rename-Item pairwise-tui.exe.old pairwise-tui.exe
```

Then choose **Skip this version** when that release is offered again, or turn automatic updates off.

**If the app cannot replace itself** (for example it was installed by an administrator into a folder you cannot write to), the overlay only tells you about the new version and where to download it. The app never asks for administrator rights.

On Linux the updated file keeps its executable permission, and an AppImage is replaced by the new AppImage. Running from source (`bun run start`) never checks or updates.

## Interface

Three tabs, navigated with `1` / `2` / `3` or `[` / `]`:

| Tab | Purpose |
|-----|---------|
| **Model** | Define parameters (name + comma-separated values), PICT constraints, and sub-models with their own combination order |
| **Options** | Set combination order, randomize seed, case sensitivity, output file path, output format, the ask-where-to-save prompt, storage path, file template, AI model, automatic updates |
| **Results** | View generated test cases in a scrollable table |

### Keyboard shortcuts

**Global:**

| Key | Action |
|-----|--------|
| `g` | Generate test cases (runs PICT); with **Ask where to save** on, opens the save dialog afterwards |
| `s` | Save results to output file (see [Saving results](#saving-results): `{timestamp}`, `~` and typed extensions are honoured) |
| `w` | Write model to storage |
| `o` | Open model from storage (file picker) |
| `m` | Open message log overlay |
| `t` | Cycle through themes |
| `?` | Open PICT documentation |
| `i` | Open AI prompt overlay (or AI setup if no API key configured) |
| `F2` | Open AI setup overlay |
| `q` / `Ctrl+C` | Quit (`q` only when no text field is focused — press `Esc` first; `Ctrl+C` always works) |
| `1` / `2` / `3` | Switch tabs |
| `[` / `]` | Previous / next tab |

**Model tab — params panel:**

| Key | Action |
|-----|--------|
| `a` | Add parameter |
| `d` | Delete selected parameter |
| `e` | Edit values for selected parameter |
| `c` | Edit constraints |
| `x` | Clear entire model (prompts for confirmation) |
| `b` | Switch to sub-models panel |
| `Tab` | Switch to values panel |
| `↑` / `↓` | Navigate parameters |
| `Escape` | Return to params panel / cancel edit |

**Results tab:**

| Key | Action |
|-----|--------|
| `↑` / `↓` | Scroll test cases |

**Message log overlay** (`m`):

| Key | Action |
|-----|--------|
| `↑` / `↓` | Navigate log entries |
| `c` | Copy selected entry to clipboard |
| `a` | Copy all entries to clipboard |
| `m` / `Escape` | Close overlay |

**AI setup overlay** (`F2` or `i` without key):

| Key | Action |
|-----|--------|
| `Enter` | Save API key |
| `d` | Clear saved API key |
| `Escape` | Close overlay |

**AI prompt overlay** (`i`):

| Key | Action |
|-----|--------|
| `Ctrl+G` | Generate parameters from description |
| `F2` | Switch to AI setup |
| `Escape` | Cancel |

**Documentation overlay** (`?`):

| Key | Action |
|-----|--------|
| `↑` / `↓` | Navigate chapters / scroll content |
| `Enter` | Open selected chapter |
| `Escape` | Back / close |

**Save dialog** (after `g`, with **Ask where to save** on):

| Key | Action |
|-----|--------|
| `Enter` | Save to the shown path and format (becomes the new default) |
| `↑` / `↓` | Cycle output format |
| `Escape` | Skip saving |

## Saving results

Results are written to the **Output file path** in the Options tab, in the format shown next to it (TXT, JSON, CSV, XLSX or Markdown). A few rules make the path do more work for you:

- `{timestamp}` in the path expands to the UTC time of the save (`2026-09-18T08-40-27`), so each run gets its own file instead of overwriting the last one. The default is `output_{timestamp}.txt`.
- A leading `~` is your home directory on both Linux and Windows: `~/tests/cases.csv` works everywhere, and `~\tests\cases.csv` also works on Windows (on Linux a backslash is an ordinary file-name character, so it is left as typed). The same applies to the model **Storage path**.
- A known extension in the path wins over the format selector, so the file content always matches its name. Typing `cases.json` while the selector says TXT writes JSON.

### Ask where to save

Turn on **Ask where to save** in the Options tab (`Tab` to the field, `Enter` to toggle; the setting persists) and every successful `g` run opens a small dialog before anything is written:

| Key | Action |
|-----|--------|
| `Enter` | Save to the shown path and format, and make them the new default |
| `↑` / `↓` | Cycle the format (the path's extension follows) |
| type | Edit the path; a typed extension picks the format |
| `Escape` | Skip saving (`s` still saves later) |

A failed save keeps the dialog open with your path so you can correct it, and does not touch the saved default. If an overlay such as the message log is open, or you are typing in a text field, when the run finishes, nothing changes on screen: the status line reports the result and tells you which keys to press (`3` for the Results tab, `s` to save).

## AI Parameter Generation

Pairwise-TUI can generate PICT parameters automatically from a natural language description using Claude.

### Setup

1. Get an Anthropic API key from [console.anthropic.com](https://console.anthropic.com).
2. Press `F2` (or press `i` when no key is configured) to open the AI Setup overlay.
3. Type your API key and press `Enter` to save it. Press `d` to clear a saved key.

The key is stored at:
- Linux/macOS: `~/.config/pairwise-tui/credentials.json` (chmod 600)
- Windows: `%APPDATA%\pairwise-tui\credentials.json`

The `ANTHROPIC_API_KEY` environment variable takes precedence over the stored key.

### Usage

1. Press `i` to open the AI prompt overlay.
2. Describe the feature or test scenario in plain text, e.g. `Login form with email, password, and remember-me checkbox`.
3. Press `Ctrl+G` to generate parameters.
4. Review the generated parameters in the Model tab.
5. Press `g` to run PICT and generate test cases.

### Model selection

In the **Options** tab, tab to the **AI Model** field and press `Enter` to cycle through models:

| Model | Characteristics |
|-------|----------------|
| `claude-haiku-5-5` | Fastest, lowest cost, for simple scenarios |
| `claude-sonnet-5-6` | Balanced speed and capability (default) |
| `claude-opus-5-6` | More capable, for complex domain models |
| `claude-fable-5-2` | Most capable, slowest and highest cost |

Opus 5.6 and Fable 5.2 require 30-day data retention and are not available to organizations on zero data retention (ZDR).

## Model file format

Saved model files use the `.pictm` extension (e.g. `model_2026-07-10T....pictm`) and contain plain PICT-compatible text:

```
OS: Windows, Linux, macOS
Browser: Chrome, Firefox, Safari
Language: EN, DE, FR

IF [OS] = "Linux" THEN [Browser] <> "Safari";
```

Related parameters can be grouped into a sub-model with its own combination order using `{ Param1, Param2 } @ N` syntax.

## Development

### Requirements

- [Bun](https://bun.sh) runtime
- [Git LFS](https://git-lfs.github.com/) (for PICT binaries)

The PICT binaries (`binaries/pict` and `binaries/pict.exe`) are stored in Git LFS. You must have Git LFS installed and pull the files before running the app:

```bash
git lfs install
git lfs checkout
```

Then install dependencies and start:

```bash
bun install
bun run dev
```

### Available scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Run in watch mode |
| `bun run start` | Run the app |
| `bun run check` | Biome lint/format check |
| `bun run typecheck` | TypeScript type-check |
| `bun run build:dist` | Build Linux and Windows executables to `dist/` |
| `bun run build:dist:linux` | Build the Linux executable |
| `bun run build:dist:windows` | Build the Windows executable |
| `bun run package:appimage` | Package the Linux AppImage |

## Building standalone executables

```bash
bun run build:dist
```

Outputs self-contained executables to `dist/` for Linux and Windows (no Bun required to run).

Windows builds must run on Windows for the custom executable icon to be embedded.

To package the Linux AppImage after building the Linux executable:

```bash
bun run build:dist:linux
APPIMAGETOOL=./dist/appimagetool.AppImage bun run package:appimage
```

The release workflow publishes three artifacts, plus `SHA256SUMS.txt` with their checksums:

- `pairwise-tui.exe` for Windows with the custom app icon
- `pairwise-tui` as the raw Linux executable
- `Pairwise-TUI-x86_64.AppImage` as the desktop-friendly Linux download

Installed copies find their update by these exact names and verify it against `SHA256SUMS.txt`, so the names must not change.

To create a new release, set the new version in `package.json` (it is the single source of the version: the app shows it and compares it with release tags), commit, then tag that commit with the same number:

```bash
# after committing "version": "1.2.3" in package.json
git tag v1.2.3
git push --tags
```

This triggers the GitHub Actions release workflow, which builds the Windows executable, Linux executable, and Linux AppImage, then publishes them to the Releases page automatically. The workflow stops before building if the tag and the `package.json` version differ.

To try the update flow locally without publishing anything, see `scripts/dev-fake-release.ts`.
