# HTML Review Workbench

HTML Review Workbench is a desktop-only plugin for reviewing local HTML folders inside a vault. It indexes `.html` and `.htm` files, renders them in a sandboxed preview, stores persistent page notes, tracks highlights/comments/freehand marks, and exports review reports.

It can also host interactive HTML companions for design-review workflows, including local Figma-style preview/editor exports. Real Figma `.fig` files are proprietary, so this plugin treats `.fig` files as source attachments and uses exported or generated HTML/SVG/PNG companions for rendered review.

## Features

- Index a vault folder of HTML files.
- Render interactive local HTML in a three-pane review workspace.
- Toggle trusted local script execution for HTML exports that require JavaScript.
- Add page notes that autosave to Markdown review files.
- Add text highlights, comments, severity/status metadata, and freehand marks.
- Review annotations in a side panel.
- Export a current page or full folder review to HTML and PDF.
- Open generated review notes from the workbench.

## Install

### Community Plugin Directory

After this plugin is accepted into the community directory, install it from Obsidian's Community Plugins browser by searching for `HTML Review Workbench`.

### Manual Install

1. Download `main.js`, `manifest.json`, and `styles.css` from the latest GitHub release.
2. Create this folder inside your vault:

   ```text
   .obsidian/plugins/html-review-workbench/
   ```

3. Place the three files in that folder.
4. Reload Obsidian and enable `HTML Review Workbench` in Community Plugins.

## Usage

1. Open the command palette.
2. Run `HTML Review Workbench: Open workbench`.
3. Click `Folder` and select a vault folder containing HTML files.
4. Select a page from the indexed file list.
5. Use the center pane to review the rendered HTML.
6. Use the right pane for notes, annotations, change requests, and export preview.

## Design / Figma Workflows

Figma `.fig` files cannot be rendered directly by this plugin. For design review:

- Keep the `.fig` file in the vault as a source attachment.
- Export or generate an HTML/SVG/PNG companion preview.
- Review the companion file in HTML Review Workbench.
- Use notes, comments, highlights, and freehand marks to capture feedback.

## Security

HTML script execution is disabled unless trusted local scripts are enabled in plugin settings. Only enable trusted scripts for files you control.

## Release Files

Each release must attach these files individually:

- `main.js`
- `manifest.json`
- `styles.css`

The release tag must exactly match the version in `manifest.json`, for example `0.1.0`.
