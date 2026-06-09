# HTML Review Workbench Install

This package is for Obsidian desktop community plugins.

## Goal

Install the `html-review-workbench` plugin into an Obsidian vault with the smallest safe set of files:

- `manifest.json`
- `main.js`
- `styles.css`

## Agent install steps

1. Locate the target vault folder.
2. Create the plugin directory:
   - `<VAULT>/.obsidian/plugins/html-review-workbench`
3. Important:
   - The archive/package may be named `Obsidian-cli-mcp-html-review-workbench`, but the installed folder name must stay `html-review-workbench` because Obsidian matches the folder to the plugin id in `manifest.json`.
4. Copy these files into that directory:
   - `manifest.json`
   - `main.js`
   - `styles.css`
5. Start or reload Obsidian desktop.
6. Open `Settings -> Community plugins`.
7. Enable `HTML Review Workbench`.

## Verification

After enablement, confirm these commands exist:

- `html-review-workbench:open-workbench`
- `html-review-workbench:open-html-folder`
- `html-review-workbench:export-current-page`
- `html-review-workbench:export-full-folder`
- `html-review-workbench:open-current-page-note`
- `html-review-workbench:rebuild-html-tree-index`

## CLI verification

If Obsidian CLI is available:

```powershell
obsidian plugin id=html-review-workbench
obsidian commands | Select-String html-review-workbench
obsidian command id=html-review-workbench:open-workbench
```

## Safety notes

- Desktop-only plugin.
- HTML scripts stay disabled by default.
- Source HTML files are reviewed in-place and are not supposed to be rewritten by the plugin.
