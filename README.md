# Jumper — viewport bookmarks for Figma

Save spots on your canvas (page + position + zoom) to number slots and jump between them with one keystroke — like camera bookmarks in a 3D app.

| Keys | Action |
|---|---|
| `Ctrl` + `1`…`9` | Jump to view 1–9 (switches page if needed) |
| `Ctrl` + `Opt` + `1`…`9` | Save the current view to slot 1–9 |
| `Ctrl` + `0` | Jump back to where you were (press again to toggle) |

Each action shows a short message at the bottom of Figma (`Saved View 1 (Page name)`, `→ View 1`, `← Back`). Modifier keys never type characters, so text editing is unaffected.

## Why a plugin + macOS shortcuts?

Figma has no built-in saved views, and plugins can't listen for keystrokes on the canvas. So Jumper is split in two:

1. **The plugin** exposes one menu command per action (`Go to View 1`, `Save View 1`, …). Each command runs headless, moves the viewport and closes immediately.
2. **macOS App Shortcuts** bind keys to those menu items. This only works in the **Figma desktop app on macOS**.

## Install

1. Clone this repo:
   ```bash
   git clone https://github.com/william-on-display/figma-jumper.git
   ```
2. In the Figma desktop app, open any design file and go to **Plugins → Development → Import plugin from manifest…**, then pick `manifest.json` from the cloned folder.
3. Add the shortcuts:
   ```bash
   ./setup-shortcuts.sh
   ```
4. Quit Figma completely (`Cmd+Q`) and reopen it.

To check the keys are hooked up, open **Plugins → Development → Jumper → Go to View** in the macOS menu bar — each item should show its shortcut (`⌃1`, `⌃2`, …).

To remove the shortcuts again:
```bash
./setup-shortcuts.sh --remove
```

## Commands

All commands are also available from **Plugins → Development → Jumper**:

- **Go to View 1–9** — jump to a saved view.
- **Save View 1–9** — save the current page, position and zoom.
- **Jump Back** — return to where you were before the last jump.
- **List Saved Views** — show every saved slot with its page and zoom.

## How views are stored

- Views are saved **inside each Figma file** (as plugin data), so every file has its own slots 1–9 and they survive reopening the file. Anyone who runs Jumper on the same file sees the same views.
- **Jump Back** is stored per user, so collaborators don't overwrite each other's.
- Saving needs edit access to the file.
- If a saved page is deleted, jumping to it shows `Page "…" no longer exists`.

## Changing the keys

Edit the key codes in [`setup-shortcuts.sh`](setup-shortcuts.sh) and run it again (`^` = Ctrl, `~` = Option, `@` = Cmd, `$` = Shift). Avoid bare number keys — Figma uses them to set layer opacity.

## Files

- [`manifest.json`](manifest.json) — plugin definition and menu commands
- [`code.js`](code.js) — save / jump logic
- [`setup-shortcuts.sh`](setup-shortcuts.sh) — adds or removes the macOS App Shortcuts

## License

[MIT](LICENSE)
