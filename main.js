"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// html-review-workbench/src/core/path.ts
function normalizeVaultPath(raw) {
  return raw.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/+/g, "/");
}
function pathKey(raw) {
  return normalizeVaultPath(raw).toLowerCase();
}
function isHtmlFile(filePath) {
  return /\.(html?|HTML?)$/.test(filePath);
}
function resolveRelativeHtmlPath(fromFile, href) {
  if (!href || /^https?:\/\//i.test(href) || href.startsWith("mailto:") || href.startsWith("tel:")) return null;
  const clean = href.split("#")[0].split("?")[0];
  if (!clean) return null;
  const base = import_node_path.default.posix.dirname(normalizeVaultPath(fromFile));
  return normalizeVaultPath(import_node_path.default.posix.join(base, clean));
}
function slugFromPath(filePath) {
  return normalizeVaultPath(filePath).replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "");
}
var import_node_path;
var init_path = __esm({
  "html-review-workbench/src/core/path.ts"() {
    "use strict";
    import_node_path = __toESM(require("node:path"), 1);
  }
});

// html-review-workbench/src/core/annotation-store.ts
function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}
async function ensureVaultFolder(app, folderPath) {
  const normalized = (0, import_obsidian.normalizePath)(folderPath);
  const parts = normalized.split("/").filter(Boolean);
  let current = "";
  for (const part of parts) {
    current = current ? (0, import_obsidian.normalizePath)(`${current}/${part}`) : part;
    if (!app.vault.getAbstractFileByPath(current)) {
      await app.vault.createFolder(current).catch(() => void 0);
    }
  }
}
var import_node_path2, import_obsidian, AnnotationStore;
var init_annotation_store = __esm({
  "html-review-workbench/src/core/annotation-store.ts"() {
    "use strict";
    import_node_path2 = __toESM(require("node:path"), 1);
    import_obsidian = require("obsidian");
    init_path();
    AnnotationStore = class {
      constructor(app, project) {
        this.app = app;
        this.project = project;
      }
      annotationPath(filePath) {
        return (0, import_obsidian.normalizePath)(`${this.project.reviewNotesFolder}/projects/${this.project.id}/annotations/${slugFromPath(filePath)}.json`);
      }
      async load(filePath) {
        const file = this.app.vault.getAbstractFileByPath(this.annotationPath(filePath));
        if (!file || !("path" in file)) return { highlights: [], comments: [], strokes: [] };
        const raw = await this.app.vault.read(file);
        const parsed = JSON.parse(raw);
        return {
          highlights: ensureArray(parsed.highlights),
          comments: ensureArray(parsed.comments),
          strokes: ensureArray(parsed.strokes)
        };
      }
      async save(filePath, data) {
        const target = this.annotationPath(filePath);
        const payload = JSON.stringify(data, null, 2);
        const existing = this.app.vault.getAbstractFileByPath(target);
        if (existing && "path" in existing) {
          await this.app.vault.modify(existing, payload);
          return;
        }
        await ensureVaultFolder(this.app, import_node_path2.default.posix.dirname(target));
        await this.app.vault.create(target, payload);
      }
    };
  }
});

// html-review-workbench/src/util/escape.ts
function escapeHTML(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
var init_escape = __esm({
  "html-review-workbench/src/util/escape.ts"() {
    "use strict";
  }
});

// html-review-workbench/src/core/export-html.ts
function renderMarkdown(text) {
  const escaped = escapeHTML(text);
  return escaped.replace(/^# (.*)$/gm, "<h1>$1</h1>").replace(/^## (.*)$/gm, "<h2>$1</h2>").replace(/^### (.*)$/gm, "<h3>$1</h3>").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/==(.+?)==/g, "<mark>$1</mark>").replace(/`(.+?)`/g, "<code>$1</code>").replace(/^\- (.*)$/gm, "<li>$1</li>").replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br>");
}
function buildExportHtml(input) {
  const { options, files, notes, annotations } = input;
  const body = files.map((file) => {
    const note = `<p>${renderMarkdown(notes.get(file.path) ?? "")}</p>`;
    const ann = annotations.get(file.path);
    const missing = options.includeMissingWarnings && file.missingLinks.length ? `<ul>${file.missingLinks.map((link) => `<li>${escapeHTML(link)}</li>`).join("")}</ul>` : "";
    const highlights = ann?.highlights ?? [];
    const comments = ann?.comments ?? [];
    return `
      <section class="page">
        <h2>${escapeHTML(file.title)}</h2>
        <p class="path">${escapeHTML(file.relativePath)}</p>
        ${missing ? `<h3>Missing links</h3>${missing}` : ""}
        <div class="note">${note}</div>
        <h3>Highlights</h3>
        <ul>${highlights.map((h) => `<li>${escapeHTML(h.selector?.exact ?? h.text ?? "")}</li>`).join("") || "<li>None</li>"}</ul>
        <h3>Comments</h3>
        <ul>${comments.map((c) => `<li>${escapeHTML(c.text ?? "")} <em>${escapeHTML(c.status ?? "open")}</em></li>`).join("") || "<li>None</li>"}</ul>
      </section>`;
  }).join("\n");
  return `<!doctype html>
  <html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHTML(options.project.name)} Export</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 24px; color: #111; background: ${options.darkTheme ? "#111" : "#fff"}; ${options.darkTheme ? "color:#eee;" : ""} }
      .path { color: #666; font-size: 12px; }
      .page { page-break-after: always; margin-bottom: 24px; }
      .note { border: 1px solid #ccc; padding: 12px; margin: 12px 0; }
    </style>
  </head>
  <body>
    <h1>${escapeHTML(options.project.name)}</h1>
    <p>Source root: ${escapeHTML(options.project.sourceRoot)}</p>
    <p>Exported: ${escapeHTML((/* @__PURE__ */ new Date()).toISOString())}</p>
    ${body}
  </body></html>`;
}
var init_export_html = __esm({
  "html-review-workbench/src/core/export-html.ts"() {
    "use strict";
    init_escape();
  }
});

// html-review-workbench/src/core/link-resolver.ts
var link_resolver_exports = {};
__export(link_resolver_exports, {
  resolveLink: () => resolveLink
});
function resolveLink(fromFile, href, indexedFiles) {
  const trimmed = href.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("mailto:") || trimmed.startsWith("tel:")) {
    return { href: trimmed, external: true, missing: false };
  }
  if (trimmed.startsWith("#")) {
    return { href: trimmed, anchor: trimmed.slice(1), external: false, missing: false };
  }
  const [rawPath, rawAnchor] = trimmed.split("#");
  const resolved = resolveRelativeHtmlPath(fromFile, rawPath);
  if (!resolved) return { href: trimmed, external: false, missing: true };
  const key = pathKey(resolved);
  return {
    href: trimmed,
    targetPath: normalizeVaultPath(resolved),
    anchor: rawAnchor,
    external: false,
    missing: !indexedFiles.has(key)
  };
}
var init_link_resolver = __esm({
  "html-review-workbench/src/core/link-resolver.ts"() {
    "use strict";
    init_path();
  }
});

// html-review-workbench/src/core/indexer.ts
function stripTags(input) {
  return input.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function naturalSort(a, b) {
  return a.localeCompare(b, void 0, { numeric: true, sensitivity: "base" });
}
async function indexHtmlFolder(vault, rootPath) {
  const root = vault.getAbstractFileByPath(normalizeVaultPath(rootPath));
  if (!root || typeof root !== "object" || !("children" in root)) throw new Error(`Folder not found: ${rootPath}`);
  const files = [];
  const walk = (file) => {
    if (file && typeof file.path === "string" && !("children" in file) && isHtmlFile(file.path)) files.push(file);
    if (file && "children" in file) file.children.forEach(walk);
  };
  walk(root);
  files.sort((a, b) => naturalSort(a.path, b.path));
  const indexed = new Set(files.map((file) => pathKey(file.path)));
  const metas = [];
  const missingByFile = /* @__PURE__ */ new Map();
  for (const file of files) {
    const html = await vault.cachedRead(file);
    const title = stripTags((html.match(titleRe)?.[1] ?? html.match(h1Re)?.[1] ?? file.basename).trim());
    const h1 = stripTags(html.match(h1Re)?.[1] ?? "");
    const links = [...html.matchAll(hrefRe)].map((match) => match[1]).filter(Boolean);
    const assets = [...html.matchAll(srcRe)].map((match) => match[1]).filter(Boolean);
    const anchors = [...html.matchAll(idRe)].map((match) => match[1]).filter(Boolean);
    const missingLinks = [];
    for (const link of links) {
      const resolved = resolveLink(file.path, link, indexed);
      if (resolved.missing) missingLinks.push(link);
    }
    missingByFile.set(file.path, missingLinks);
    metas.push({
      path: file.path,
      relativePath: normalizeVaultPath(file.path),
      title,
      h1,
      anchors,
      links,
      assets,
      missingLinks
    });
  }
  return { files: metas, missingByFile };
}
var titleRe, h1Re, hrefRe, srcRe, idRe;
var init_indexer = __esm({
  "html-review-workbench/src/core/indexer.ts"() {
    "use strict";
    init_path();
    init_link_resolver();
    titleRe = /<title[^>]*>([\s\S]*?)<\/title>/i;
    h1Re = /<h1[^>]*>([\s\S]*?)<\/h1>/i;
    hrefRe = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi;
    srcRe = /<(?:img|script|source|link)[^>]+(?:src|href)=["']([^"']+)["'][^>]*>/gi;
    idRe = /\sid=["']([^"']+)["']/gi;
  }
});

// html-review-workbench/src/core/text-anchors.ts
function buildQuoteSelector(text, selectionStart, selectionEnd) {
  const exact = text.slice(selectionStart, selectionEnd);
  return {
    exact,
    prefix: text.slice(Math.max(0, selectionStart - 32), selectionStart),
    suffix: text.slice(selectionEnd, Math.min(text.length, selectionEnd + 32)),
    startOffset: selectionStart,
    endOffset: selectionEnd
  };
}
var init_text_anchors = __esm({
  "html-review-workbench/src/core/text-anchors.ts"() {
    "use strict";
  }
});

// html-review-workbench/src/core/pdf-exporter.ts
function escapePdfText(text) {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
function toLines(html) {
  return html.replace(/<\/(p|div|section|h[1-6]|li|tr)>/gi, "\n").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ").split(/\n+/).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);
}
function buildPdf(lines) {
  const objects = [];
  const pageContent = lines.length ? lines : ["No content"];
  const maxPerPage = 42;
  const pages = [];
  for (let i = 0; i < pageContent.length; i += maxPerPage) {
    pages.push(pageContent.slice(i, i + maxPerPage));
  }
  const pageObjects = [];
  const contentObjects = [];
  const catalogObj = 1;
  const pagesObj = 2;
  let nextObj = 3;
  for (const pageLines of pages) {
    const contentObj = nextObj++;
    const pageObj = nextObj++;
    contentObjects.push(contentObj);
    pageObjects.push(pageObj);
    const commands = [
      "BT",
      "/F1 11 Tf",
      "40 760 Td"
    ];
    pageLines.forEach((line, index) => {
      const yOffset = index === 0 ? 0 : -14;
      if (index > 0) commands.push(`0 ${yOffset} Td`);
      commands.push(`(${escapePdfText(line).slice(0, 160)}) Tj`);
    });
    commands.push("ET");
    const stream = commands.join("\n");
    objects[contentObj] = `<< /Length ${Buffer.byteLength(stream, "utf8")} >>
stream
${stream}
endstream`;
  }
  objects[catalogObj] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objects[pagesObj] = `<< /Type /Pages /Kids [${pageObjects.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjects.length} >>`;
  for (let i = 0; i < pageObjects.length; i += 1) {
    const pageObj = pageObjects[i];
    const contentObj = contentObjects[i];
    objects[pageObj] = `<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${nextObj} 0 R >> >> /Contents ${contentObj} 0 R >>`;
  }
  const fontObj = nextObj;
  objects[fontObj] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`;
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 1; i < objects.length; i += 1) {
    const body = objects[i];
    if (!body) continue;
    offsets[i] = Buffer.byteLength(pdf, "utf8");
    pdf += `${i} 0 obj
${body}
endobj
`;
  }
  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  const count = objects.length;
  pdf += `xref
0 ${count}
`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < count; i += 1) {
    const off = offsets[i] ?? 0;
    pdf += `${String(off).padStart(10, "0")} 00000 n 
`;
  }
  pdf += `trailer
<< /Size ${count} /Root ${catalogObj} 0 R >>
startxref
${xrefOffset}
%%EOF
`;
  return Buffer.from(pdf, "utf8");
}
async function exportHtmlToPdf(html, outputPath, fs) {
  const buffer = buildPdf(toLines(html));
  await fs.writeFile(outputPath, buffer);
}
var init_pdf_exporter = __esm({
  "html-review-workbench/src/core/pdf-exporter.ts"() {
    "use strict";
  }
});

// html-review-workbench/src/core/note-store.ts
async function ensureVaultFolder2(app, folderPath) {
  const normalized = (0, import_obsidian2.normalizePath)(folderPath);
  const parts = normalized.split("/").filter(Boolean);
  let current = "";
  for (const part of parts) {
    current = current ? (0, import_obsidian2.normalizePath)(`${current}/${part}`) : part;
    if (!app.vault.getAbstractFileByPath(current)) {
      await app.vault.createFolder(current).catch(() => void 0);
    }
  }
}
var import_node_path3, import_obsidian2, PageNoteStore;
var init_note_store = __esm({
  "html-review-workbench/src/core/note-store.ts"() {
    "use strict";
    import_node_path3 = __toESM(require("node:path"), 1);
    import_obsidian2 = require("obsidian");
    init_path();
    PageNoteStore = class {
      constructor(app, project) {
        this.app = app;
        this.project = project;
      }
      notePathFor(htmlPath) {
        const rel = slugFromPath(htmlPath);
        return (0, import_obsidian2.normalizePath)(`${this.project.reviewNotesFolder}/projects/${this.project.id}/notes/${rel}.md`);
      }
      async ensureNote(htmlPath, title, sourceRoot) {
        const notePath = this.notePathFor(htmlPath);
        const existing = this.app.vault.getAbstractFileByPath(notePath);
        if (existing && "path" in existing) return notePath;
        await ensureVaultFolder2(this.app, import_node_path3.default.posix.dirname(notePath));
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const content = `---
review_source_root: ${JSON.stringify(sourceRoot)}
review_file: ${JSON.stringify(htmlPath)}
review_title: ${JSON.stringify(title)}
created: ${JSON.stringify(now)}
updated: ${JSON.stringify(now)}
review_status: "open"
---

# ${title}
`;
        await this.app.vault.create(notePath, content);
        return notePath;
      }
    };
  }
});

// html-review-workbench/src/view.ts
var view_exports = {};
__export(view_exports, {
  HtmlReviewWorkbenchView: () => HtmlReviewWorkbenchView,
  VIEW_TYPE: () => VIEW_TYPE
});
var import_obsidian3, VIEW_TYPE, FolderModal, HtmlReviewWorkbenchView;
var init_view = __esm({
  "html-review-workbench/src/view.ts"() {
    "use strict";
    import_obsidian3 = require("obsidian");
    init_annotation_store();
    init_export_html();
    init_indexer();
    init_text_anchors();
    init_pdf_exporter();
    init_note_store();
    init_path();
    VIEW_TYPE = "html-review-workbench";
    FolderModal = class extends import_obsidian3.Modal {
      constructor(app, submit) {
        super(app);
        this.submit = submit;
      }
      onOpen() {
        const { contentEl } = this;
        contentEl.empty();
        contentEl.createEl("h2", { text: "Open HTML folder" });
        const input = contentEl.createEl("input", { type: "text" });
        input.style.width = "100%";
        new import_obsidian3.Setting(contentEl).addButton((button) => button.setButtonText("Open").setCta().onClick(() => {
          const value = normalizeVaultPath(input.value);
          this.close();
          this.submit(value);
        }));
      }
    };
    HtmlReviewWorkbenchView = class extends import_obsidian3.ItemView {
      constructor(leaf, plugin, settings) {
        super(leaf);
        this.rootPath = "";
        this.project = null;
        this.files = [];
        this.selectedPath = "";
        this.annotations = /* @__PURE__ */ new Map();
        this.notes = /* @__PURE__ */ new Map();
        this.history = [];
        this.historyIndex = -1;
        this.autosaveHandle = null;
        this.treeCollapsed = false;
        this.filterText = "";
        this.previewHtml = "";
        this.trustedFolder = false;
        this.activeRightTab = "note";
        this.drawMode = false;
        this.activeStroke = null;
        this.strokeColor = "#ff7a59";
        this.strokeWidth = 3;
        this.previewFrame = null;
        this.previewOverlay = null;
        this.previewViewportTarget = null;
        this.previewViewportListener = () => this.renderStrokeOverlay();
        this.windowResizeListener = () => this.renderStrokeOverlay();
        this.plugin = plugin;
        this.settings = settings;
      }
      getViewType() {
        return VIEW_TYPE;
      }
      getDisplayText() {
        return "HTML Review Workbench";
      }
      getIcon() {
        return "file";
      }
      async onOpen() {
        this.contentEl.empty();
        this.contentEl.addClass("html-review-workbench");
        this.renderShell();
        const rememberedRoot = normalizeVaultPath(this.settings.lastRootPath ?? "");
        if (!this.rootPath && rememberedRoot && this.plugin.app.vault.getAbstractFileByPath(rememberedRoot)) {
          this.rootPath = rememberedRoot;
        }
        const rememberedSelected = normalizeVaultPath(this.settings.lastSelectedPath ?? "");
        if (!this.selectedPath && rememberedSelected) {
          this.selectedPath = rememberedSelected;
        }
        if (!this.rootPath && this.selectedPath) {
          this.rootPath = this.inferRootPathFromSelection();
        }
        if (!this.rootPath && this.plugin.app.vault.getAbstractFileByPath("HTML Review Test")) {
          this.rootPath = "HTML Review Test";
        }
        if (this.plugin.app.vault.getAbstractFileByPath(this.rootPath)) {
          await this.reloadIndex();
        }
      }
      onClose() {
        if (this.autosaveHandle) window.clearInterval(this.autosaveHandle);
        this.cleanupPreviewListeners();
        return Promise.resolve();
      }
      renderShell() {
        this.contentEl.empty();
        const header = this.contentEl.createDiv({ cls: "hrw-header" });
        const titleWrap = header.createDiv({ cls: "hrw-header-copy" });
        titleWrap.createEl("div", { cls: "hrw-header-title", text: "HTML Review Workbench" });
        titleWrap.createEl("div", { cls: "hrw-header-subtitle", text: "Index vault HTML, review pages, save notes, and export a clean report." });
        header.createDiv({ cls: "hrw-header-status", text: this.headerStatusText() });
        const toolbar = this.contentEl.createDiv({ cls: "hrw-toolbar" });
        const toolbarGroups = [
          toolbar.createDiv({ cls: "hrw-toolbar-group" }),
          toolbar.createDiv({ cls: "hrw-toolbar-group" }),
          toolbar.createDiv({ cls: "hrw-toolbar-group" })
        ];
        [["Source", "source"], ["Markup", "markup"], ["Export", "export"]].forEach(([label, kind], index) => {
          toolbarGroups[index].addClass(`hrw-toolbar-group-${kind}`);
          toolbarGroups[index].createEl("div", { cls: "hrw-toolbar-label", text: label });
        });
        const addButton = (groupIndex, label, title, onClick, enabled = true, active = false, variant = "neutral", icon = "") => {
          const button = toolbarGroups[groupIndex].createEl("button", { cls: `hrw-toolbar-button hrw-button-${variant}` });
          if (icon && import_obsidian3.setIcon) {
            const iconEl = button.createSpan({ cls: "hrw-button-icon" });
            import_obsidian3.setIcon(iconEl, icon);
          }
          button.createSpan({ cls: "hrw-button-label", text: label });
          button.title = title;
          button.disabled = !enabled;
          button.setAttr("aria-label", title);
          if (active) button.addClass("is-active");
          button.onclick = onClick;
          return button;
        };
        const strokeCount = this.annotations.get(this.selectedPath)?.strokes.length ?? 0;
        addButton(0, "Folder", "Choose a vault folder that contains .html or .htm files.", () => void this.pickFolder(), true, false, "source", "folder-open");
        addButton(0, "Reindex", "Rescan the current folder after files change.", () => void this.reloadIndex(), Boolean(this.rootPath), false, "source", "refresh-cw");
        addButton(0, this.treeCollapsed ? "Expand" : "Collapse", "Toggle the folder sections in the file list.", () => {
          this.treeCollapsed = !this.treeCollapsed;
          this.renderLeft();
        }, this.files.length > 0, false, "source", this.treeCollapsed ? "chevrons-down" : "chevrons-up");
        addButton(1, "Highlight", "Select text inside the preview, then save it as a tracked highlight.", () => void this.addHighlight(), Boolean(this.selectedPath), false, "highlight", "highlighter");
        addButton(1, "Comment", "Add a review comment for the current page.", () => void this.addComment(), Boolean(this.selectedPath), false, "comment", "message-square-plus");
        addButton(1, this.drawMode ? "Drawing" : "Draw", this.drawMode ? "Stop handwritten markup mode." : "Turn on handwritten markup mode and drag on the preview.", () => void this.toggleStrokeMode(), Boolean(this.selectedPath), this.drawMode, "draw", "pen-line");
        addButton(1, "Undo", "Remove the most recent handwritten mark on this page.", () => void this.removeLastStroke(), strokeCount > 0, false, "neutral", "undo-2");
        addButton(1, "Clear", "Remove all handwritten marks from this page.", () => void this.clearStrokes(), strokeCount > 0, false, "danger", "trash-2");
        addButton(2, "Page", "Generate HTML and PDF output for the current page review.", () => void this.exportCurrentPage(), Boolean(this.selectedPath), false, "export", "file-output");
        addButton(2, "All", "Generate HTML and PDF output for every indexed file in this folder.", () => void this.exportFullFolder(), this.files.length > 0, false, "export", "archive");
        addButton(2, "Note", "Open the vault note that stores the current page review.", () => void this.openPageNote(), Boolean(this.selectedPath), false, "note", "notebook");
        const container = this.contentEl.createDiv({ cls: "hrw-grid" });
        const left = container.createDiv({ cls: "hrw-pane hrw-left" });
        const center = container.createDiv({ cls: "hrw-pane hrw-center" });
        const right = container.createDiv({ cls: "hrw-pane hrw-right" });
        left.createDiv({ cls: "hrw-left-host" });
        center.createDiv({ cls: "hrw-center-host" });
        right.createDiv({ cls: "hrw-right-host" });
        this.renderLeft();
        this.renderCenter();
        this.renderRight();
      }
      async pickFolder() {
        await this.promptAndOpenFolder();
      }
      async setFolder(folder) {
        this.rootPath = normalizeVaultPath(folder);
        const existing = this.plugin.app.vault.getAbstractFileByPath(this.rootPath);
        if (!existing || existing instanceof import_obsidian3.TFile) {
          new import_obsidian3.Notice("Folder must be inside the vault for this build.");
          return;
        }
        this.trustedFolder = true;
        await this.persistViewState();
        await this.reloadIndex();
      }
      currentRootPath() {
        return this.rootPath || this.project?.sourceRoot || this.inferRootPathFromSelection();
      }
      inferRootPathFromSelection() {
        const selected = normalizeVaultPath(this.selectedPath ?? "");
        if (!selected) return "";
        const rememberedRoot = normalizeVaultPath(this.settings.lastRootPath ?? "");
        if (rememberedRoot && selected.startsWith(`${rememberedRoot}/`)) {
          return rememberedRoot;
        }
        return selected.split("/")[0] ?? "";
      }
      previewSandboxValue() {
        return this.settings.allowTrustedLocalScripts ? "allow-same-origin allow-scripts" : "allow-same-origin";
      }
      buildPreviewDocument(html, resourcePath) {
        const headInjection = `<base href="${resourcePath}"><meta charset="utf-8">`;
        if (/<head[\s>]/i.test(html)) {
          return html.replace(/<head([^>]*)>/i, `<head$1>${headInjection}`);
        }
        if (/<html[\s>]/i.test(html)) {
          return html.replace(/<html([^>]*)>/i, `<html$1><head>${headInjection}</head>`);
        }
        return `<!doctype html><html><head>${headInjection}</head><body>${html}</body></html>`;
      }
      async persistViewState() {
        this.plugin.settings.lastRootPath = this.currentRootPath();
        this.plugin.settings.lastSelectedPath = this.selectedPath;
        await this.plugin.saveSettings();
      }
      leftHost() {
        return this.contentEl.querySelector(".hrw-left-host");
      }
      centerHost() {
        return this.contentEl.querySelector(".hrw-center-host");
      }
      rightHost() {
        return this.contentEl.querySelector(".hrw-right-host");
      }
      renderLeft() {
        const host = this.leftHost();
        host.empty();
        const summary = host.createDiv({ cls: "hrw-pane-summary" });
        summary.createEl("div", { cls: "hrw-pane-title", text: this.project?.name ?? "HTML files" });
        summary.createEl("div", { cls: "hrw-pane-meta", text: this.leftPaneMetaText() });
        const search = host.createEl("input", { type: "search", placeholder: "Filter HTML files" });
        search.addClass("hrw-search");
        search.value = this.filterText;
        search.oninput = async () => {
          this.filterText = search.value;
          this.renderLeft();
        };
        const list = host.createDiv({ cls: "hrw-tree" });
        if (!this.currentRootPath()) {
          list.createDiv({ cls: "hrw-empty-card", text: "Start with Folder, pick a vault directory, then choose a page from the indexed tree." });
          return;
        }
        const grouped = /* @__PURE__ */ new Map();
        for (const file of this.files) {
          if (this.filterText && !file.relativePath.toLowerCase().includes(this.filterText.toLowerCase()) && !file.title.toLowerCase().includes(this.filterText.toLowerCase())) continue;
          const folder = file.relativePath.split("/").slice(0, -1).join("/");
          if (!grouped.has(folder)) grouped.set(folder, []);
          grouped.get(folder).push(file);
        }
        if (grouped.size === 0) {
          list.createDiv({ cls: "hrw-empty-card", text: "No matching HTML files for the current filter." });
          return;
        }
        [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b, void 0, { numeric: true })).forEach(([folder, items]) => {
          list.createEl("div", { cls: "hrw-folder", text: folder || "." });
          if (this.treeCollapsed) return;
          items.sort((a, b) => a.relativePath.localeCompare(b.relativePath, void 0, { numeric: true })).forEach((file) => {
            const row = list.createEl("button", { cls: `hrw-file${file.path === this.selectedPath ? " is-active" : ""}`, text: file.title });
            row.title = file.relativePath;
            row.onclick = () => this.openFile(file.path);
            const badges = row.createSpan({ cls: "hrw-badges" });
            if (this.annotations.get(file.path)?.highlights?.length) badges.createSpan({ text: "H" });
            if (this.annotations.get(file.path)?.comments?.length) badges.createSpan({ text: "C" });
            if (this.annotations.get(file.path)?.strokes?.length) badges.createSpan({ text: "S" });
            if (file.missingLinks.length) badges.createSpan({ text: "!" });
          });
        });
      }
      async renderCenter() {
        this.cleanupPreviewListeners();
        const host = this.centerHost();
        host.empty();
        const summary = host.createDiv({ cls: "hrw-pane-summary" });
        summary.createEl("div", { cls: "hrw-pane-title", text: this.selectedPath ? this.selectedTitle() : "Preview" });
        summary.createEl("div", { cls: "hrw-pane-meta", text: this.centerPaneMetaText() });
        if (this.selectedPath) {
          const modeBar = host.createDiv({ cls: "hrw-modebar" });
          modeBar.createEl("div", {
            cls: "hrw-modebar-copy",
            text: this.drawMode ? "Draw mode is on. Drag directly over the preview to leave handwritten marks." : "Browse mode. Turn on Draw when you want to scribble directly over the page."
          });
          const controls = modeBar.createDiv({ cls: "hrw-modebar-actions" });
          const browseButton = controls.createEl("button", { text: "Browse", cls: `hrw-modebar-button hrw-button-source${!this.drawMode ? " is-active" : ""}` });
          browseButton.onclick = async () => {
            if (this.drawMode) await this.toggleStrokeMode();
          };
          const drawButton = controls.createEl("button", { text: "Draw", cls: `hrw-modebar-button hrw-button-draw${this.drawMode ? " is-active" : ""}` });
          drawButton.onclick = async () => {
            if (!this.drawMode) await this.toggleStrokeMode();
          };
          const undoButton = controls.createEl("button", { text: "Undo", cls: "hrw-modebar-button" });
          undoButton.disabled = (this.annotations.get(this.selectedPath)?.strokes.length ?? 0) === 0;
          undoButton.onclick = async () => this.removeLastStroke();
          const clearButton = controls.createEl("button", { text: "Clear", cls: "hrw-modebar-button hrw-button-danger" });
          clearButton.disabled = (this.annotations.get(this.selectedPath)?.strokes.length ?? 0) === 0;
          clearButton.onclick = async () => this.clearStrokes();
          const swatches = modeBar.createDiv({ cls: "hrw-color-swatches" });
          [
            ["#ff7a59", "coral"],
            ["#f5d76e", "gold"],
            ["#6ee7f5", "cyan"],
            ["#a78bfa", "violet"]
          ].forEach(([color, name]) => {
            const swatch = swatches.createEl("button", { cls: `hrw-swatch${this.strokeColor === color ? " is-active" : ""}` });
            swatch.setAttr("aria-label", `Use ${name} pen`);
            swatch.title = `${name} pen`;
            swatch.style.backgroundColor = color;
            swatch.onclick = () => {
              this.strokeColor = color;
              this.renderStrokeOverlay();
              this.renderCenter();
            };
          });
        }
        const previewWrap = host.createDiv({ cls: "hrw-preview-wrap" });
        if (!this.selectedPath) {
          const empty = previewWrap.createDiv({ cls: "hrw-empty-state" });
          empty.createEl("div", { cls: "hrw-empty-title", text: "Open a folder and select a page." });
          empty.createEl("div", { cls: "hrw-empty-copy", text: "1. Click Folder. 2. Choose a vault HTML folder. 3. Pick a file on the left to load the sandboxed preview." });
          return;
        }
        const frame = previewWrap.createEl("iframe", { cls: "hrw-preview-frame" });
        frame.setAttr("sandbox", this.previewSandboxValue());
        this.previewFrame = frame;
        const file = this.plugin.app.vault.getAbstractFileByPath(this.selectedPath);
        if (!(file instanceof import_obsidian3.TFile)) return;
        const html = await this.plugin.app.vault.cachedRead(file);
        const resourcePath = this.plugin.app.vault.adapter.getResourcePath(file.path);
        const doc = this.buildPreviewDocument(html, resourcePath);
        frame.srcdoc = doc;
        const overlay = previewWrap.createEl("canvas", { cls: `hrw-stroke-layer${this.drawMode ? " is-active" : ""}` });
        this.previewOverlay = overlay;
        overlay.onpointerdown = (event) => this.beginStroke(event);
        overlay.onpointermove = (event) => this.extendStroke(event);
        overlay.onpointerup = (event) => void this.finishStroke(event);
        overlay.onpointercancel = () => this.cancelStroke();
        overlay.onpointerleave = (event) => {
          if (event.buttons === 1) void this.finishStroke(event);
        };
        overlay.onwheel = (event) => this.forwardPreviewWheel(event);
        frame.onload = () => {
          const body = frame.contentDocument?.body;
          if (!body) return;
          body.addEventListener("click", (event) => this.handlePreviewClick(event));
          body.addEventListener("mouseup", () => this.syncSelection());
          this.attachPreviewListeners();
          this.renderStrokeOverlay();
        };
        this.previewHtml = html;
      }
      renderRight() {
        const host = this.rightHost();
        host.empty();
        const summary = host.createDiv({ cls: "hrw-pane-summary" });
        summary.createEl("div", { cls: "hrw-pane-title", text: "Review details" });
        summary.createEl("div", { cls: "hrw-pane-meta", text: this.rightPaneMetaText() });
        const tabs = host.createDiv({ cls: "hrw-tabs" });
        const panel = host.createDiv({ cls: "hrw-right-panel" });
        const tutorial = host.createDiv({ cls: "hrw-inline-tutorial" });
        const showPageNote = () => {
          panel.empty();
          tutorial.setText("Use short page notes for findings, open questions, and next actions. Changes autosave into the review note file.");
          const toolbar = panel.createDiv({ cls: "hrw-note-toolbar" });
          const noteBox = panel.createEl("textarea", { cls: "hrw-note-editor" });
          noteBox.value = this.notes.get(this.selectedPath) ?? "";
          noteBox.oninput = () => {
            this.notes.set(this.selectedPath, noteBox.value);
            void this.scheduleNoteSave();
          };
          const insertAtCursor = (text) => {
            const start = noteBox.selectionStart ?? noteBox.value.length;
            const end = noteBox.selectionEnd ?? noteBox.value.length;
            noteBox.value = `${noteBox.value.slice(0, start)}${text}${noteBox.value.slice(end)}`;
            this.notes.set(this.selectedPath, noteBox.value);
            void this.scheduleNoteSave();
          };
          [
            ["H", "# "],
            ["B", "**bold**"],
            ["I", "*italic*"],
            ["==", "==highlight=="],
            ["\u2022", "- item"],
            ["[]", "- [ ] task"],
            ['"', "> quote"],
            ["code", "`code`"],
            ["ts", `
${(/* @__PURE__ */ new Date()).toISOString()}
`]
          ].forEach(([label, insert]) => toolbar.createEl("button", { text: label }).onclick = () => insertAtCursor(insert));
        };
        const showAnnotations = () => {
          panel.empty();
          tutorial.setText(this.drawMode ? "Draw mode is live. Drag on the page to add handwritten marks, then manage them here alongside highlights and comments." : "Annotations track highlights, handwritten marks, comments, and review status for the current page.");
          const store = this.annotations.get(this.selectedPath) ?? { highlights: [], comments: [], strokes: [] };
          const list = panel.createDiv({ cls: "hrw-list" });
          if (store.highlights.length + store.comments.length + store.strokes.length === 0) {
            list.createDiv({ cls: "hrw-empty-card", text: "No annotations yet. Select text and use Highlight, add a Comment, or turn on Draw to make handwritten marks." });
            return;
          }
          const renderRow = (ann) => {
            const row = list.createDiv({ cls: "hrw-annotation-row" });
            row.createEl("strong", { text: ann.type });
            row.createEl("div", { text: this.annotationSummary(ann) });
            const controls = row.createDiv({ cls: "hrw-inline-controls" });
            const status = controls.createEl("select");
            ["open", "resolved", "rejected"].forEach((value) => {
              const option = status.createEl("option", { text: value, value });
              if (value === (ann.status ?? "open")) option.selected = true;
            });
            status.onchange = () => {
              ann.status = status.value;
              ann.updated = (/* @__PURE__ */ new Date()).toISOString();
              void this.persistAnnotations();
              this.renderRight();
            };
            if (ann.type === "comment") {
              const severity = controls.createEl("select");
              ["question", "suggested edit", "required change", "note"].forEach((value) => {
                const option = severity.createEl("option", { text: value, value });
                if (value === (ann.severity ?? "question")) option.selected = true;
              });
              severity.onchange = () => {
                ann.severity = severity.value;
                ann.updated = (/* @__PURE__ */ new Date()).toISOString();
                void this.persistAnnotations();
                this.renderRight();
              };
            }
            controls.createEl("button", { text: "Delete" }).onclick = async () => {
              const next = this.annotations.get(this.selectedPath) ?? store;
              this.annotations.set(this.selectedPath, {
                highlights: next.highlights.filter((item) => item.id !== ann.id),
                comments: next.comments.filter((item) => item.id !== ann.id),
                strokes: next.strokes.filter((item) => item.id !== ann.id)
              });
              await this.persistAnnotations();
              this.renderRight();
            };
          };
          [...store.highlights, ...store.comments, ...store.strokes].forEach(renderRow);
        };
        const showChangeRequests = () => {
          panel.empty();
          tutorial.setText("Change requests are review comments marked as suggested edit or required change.");
          const store = this.annotations.get(this.selectedPath) ?? { highlights: [], comments: [], strokes: [] };
          const items = [...store.comments].filter((ann) => ann.severity === "required change" || ann.severity === "suggested edit");
          if (items.length === 0) {
            panel.createEl("div", { cls: "hrw-empty-card", text: "No change requests yet. Add a comment, then mark it as suggested edit or required change." });
            return;
          }
          items.forEach((ann) => {
            const row = panel.createDiv({ cls: "hrw-change-request" });
            row.createEl("strong", { text: ann.text ?? "Change request" });
            row.createEl("div", { text: ann.selector?.exact ?? "" });
          });
        };
        const showExport = () => {
          panel.empty();
          tutorial.setText("Preview the current export payload before writing the HTML and PDF files.");
          const summary2 = panel.createDiv({ cls: "hrw-export-summary" });
          summary2.createEl("div", { text: `Files: ${this.files.length}` });
          summary2.createEl("div", { text: `Current file: ${this.selectedTitle()}` });
          summary2.createEl("div", { text: `Highlights: ${this.annotations.get(this.selectedPath)?.highlights.length ?? 0}` });
          summary2.createEl("div", { text: `Comments: ${this.annotations.get(this.selectedPath)?.comments.length ?? 0}` });
          if (this.selectedPath) {
            const preview = panel.createEl("iframe", { cls: "hrw-export-preview-frame" });
            preview.setAttr("sandbox", "allow-same-origin");
            preview.srcdoc = buildExportHtml({
              options: {
                project: this.project,
                includeSnapshots: this.settings.includeSnapshotsInExports,
                includeMissingWarnings: this.settings.includeMissingWarningsInExports,
                darkTheme: this.settings.pdfTheme === "dark",
                pageSize: this.settings.pdfPageSize
              },
              files: this.files.filter((file) => file.path === this.selectedPath),
              notes: this.notes,
              annotations: this.annotations
            });
          }
        };
        const tabsMap = [
          ["Page note", "note", showPageNote],
          ["Annotations", "annotations", showAnnotations],
          ["Change requests", "changes", showChangeRequests],
          ["Export preview", "export", showExport]
        ];
        tabsMap.forEach(([name, tabKey], index) => {
          const button = tabs.createEl("button", { text: name, cls: this.isTabActive(index) ? "is-active" : "" });
          button.onclick = () => {
            this.activeRightTab = tabKey;
            this.renderRight();
          };
        });
        if (this.activeRightTab === "annotations") showAnnotations();
        else if (this.activeRightTab === "changes") showChangeRequests();
        else if (this.activeRightTab === "export") showExport();
        else showPageNote();
      }
      async reloadIndex() {
        const rootPath = this.currentRootPath();
        if (!rootPath) return;
        this.rootPath = rootPath;
        const { files } = await indexHtmlFolder(this.plugin.app.vault, this.rootPath);
        this.files = files;
        const rememberedSelected = normalizeVaultPath(this.settings.lastSelectedPath ?? "");
        if ((!this.selectedPath || !files.some((file) => file.path === this.selectedPath)) && rememberedSelected && files.some((file) => file.path === rememberedSelected)) {
          this.selectedPath = rememberedSelected;
        }
        if (!this.selectedPath || !files.some((file) => file.path === this.selectedPath)) this.selectedPath = files[0]?.path ?? "";
        await this.loadProjectState();
        await this.persistViewState();
        this.renderShell();
        await this.ensureStateForSelection();
        this.renderLeft();
        await this.renderCenter();
        this.renderRight();
      }
      async loadProjectState() {
        const rootPath = this.currentRootPath();
        if (!rootPath) return;
        this.rootPath = rootPath;
        this.project = {
          id: this.rootPath.replace(/[^\w]+/g, "-").toLowerCase(),
          name: this.rootPath.split("/").pop() ?? this.rootPath,
          sourceRoot: this.rootPath,
          created: (/* @__PURE__ */ new Date()).toISOString(),
          updated: (/* @__PURE__ */ new Date()).toISOString(),
          reviewNotesFolder: this.settings.reviewNotesFolder,
          exportFolder: this.settings.exportFolder
        };
      }
      async openFile(filePath) {
        this.selectedPath = filePath;
        this.drawMode = false;
        this.activeStroke = null;
        this.history = this.history.slice(0, this.historyIndex + 1).concat(filePath);
        this.historyIndex = this.history.length - 1;
        await this.ensureStateForSelection();
        await this.persistViewState();
        this.renderShell();
        this.renderLeft();
        await this.renderCenter();
        this.renderRight();
      }
      async ensureStateForSelection() {
        if (!this.selectedPath) return;
        if (!this.project) await this.loadProjectState();
        if (!this.project) return;
        const noteStore = new PageNoteStore(this.plugin.app, this.project);
        const notePath = await noteStore.ensureNote(this.selectedPath, this.selectedTitle(), this.rootPath);
        const noteFile = this.plugin.app.vault.getAbstractFileByPath(notePath);
        if (noteFile instanceof import_obsidian3.TFile) this.notes.set(this.selectedPath, await this.plugin.app.vault.read(noteFile));
        const annotationStore = new AnnotationStore(this.plugin.app, this.project);
        this.annotations.set(this.selectedPath, await annotationStore.load(this.selectedPath));
      }
      selectedTitle() {
        return this.files.find((f) => f.path === this.selectedPath)?.title ?? this.selectedPath;
      }
      annotationSummary(ann) {
        if (ann.type === "stroke") {
          return `Handwritten mark - ${ann.points?.length ?? 0} points`;
        }
        return ann.text ?? ann.selector?.exact ?? "(no text)";
      }
      emptyAnnotationState() {
        return { highlights: [], comments: [], strokes: [] };
      }
      cleanupPreviewListeners() {
        if (this.previewViewportTarget) {
          this.previewViewportTarget.removeEventListener("scroll", this.previewViewportListener);
          this.previewViewportTarget = null;
        }
        window.removeEventListener("resize", this.windowResizeListener);
        this.previewOverlay = null;
        this.previewFrame = null;
      }
      attachPreviewListeners() {
        const previewWindow = this.previewFrame?.contentWindow;
        if (!previewWindow) return;
        this.cleanupPreviewListeners();
        this.previewFrame = this.contentEl.querySelector(".hrw-preview-frame");
        this.previewOverlay = this.contentEl.querySelector(".hrw-stroke-layer");
        this.previewViewportTarget = previewWindow;
        previewWindow.addEventListener("scroll", this.previewViewportListener, { passive: true });
        window.addEventListener("resize", this.windowResizeListener);
      }
      currentPreviewMetrics() {
        const previewWindow = this.previewFrame?.contentWindow;
        const previewDocument = this.previewFrame?.contentDocument;
        if (!previewWindow || !previewDocument) return null;
        const docEl = previewDocument.documentElement;
        const body = previewDocument.body;
        const docWidth = Math.max(docEl?.scrollWidth ?? 0, body?.scrollWidth ?? 0, docEl?.clientWidth ?? 0, body?.clientWidth ?? 0, 1);
        const docHeight = Math.max(docEl?.scrollHeight ?? 0, body?.scrollHeight ?? 0, docEl?.clientHeight ?? 0, body?.clientHeight ?? 0, 1);
        return {
          scrollX: previewWindow.scrollX ?? docEl?.scrollLeft ?? 0,
          scrollY: previewWindow.scrollY ?? docEl?.scrollTop ?? 0,
          docWidth,
          docHeight
        };
      }
      sizeStrokeOverlay() {
        const canvas = this.previewOverlay;
        if (!(canvas instanceof HTMLCanvasElement)) return null;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx, width: rect.width, height: rect.height };
      }
      renderStrokeOverlay() {
        const sized = this.sizeStrokeOverlay();
        const metrics = this.currentPreviewMetrics();
        if (!sized || !metrics) return;
        const { ctx } = sized;
        const state = this.annotations.get(this.selectedPath) ?? this.emptyAnnotationState();
        const strokes = this.activeStroke ? [...state.strokes, this.activeStroke] : state.strokes;
        for (const stroke of strokes) {
          const points = Array.isArray(stroke.points) ? stroke.points : [];
          if (!points.length) continue;
          ctx.strokeStyle = stroke.color ?? this.strokeColor;
          ctx.lineWidth = stroke.width ?? this.strokeWidth;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.globalAlpha = stroke === this.activeStroke ? 0.95 : 0.85;
          if (points.length === 1) {
            const x = points[0].x * metrics.docWidth - metrics.scrollX;
            const y = points[0].y * metrics.docHeight - metrics.scrollY;
            ctx.beginPath();
            ctx.arc(x, y, Math.max(2, (stroke.width ?? this.strokeWidth) * 0.75), 0, Math.PI * 2);
            ctx.fillStyle = stroke.color ?? this.strokeColor;
            ctx.fill();
            continue;
          }
          ctx.beginPath();
          points.forEach((point, index) => {
            const x = point.x * metrics.docWidth - metrics.scrollX;
            const y = point.y * metrics.docHeight - metrics.scrollY;
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      forwardPreviewWheel(event) {
        if (!this.drawMode) return;
        event.preventDefault();
        this.previewFrame?.contentWindow?.scrollBy({
          left: event.deltaX,
          top: event.deltaY,
          behavior: "auto"
        });
        this.renderStrokeOverlay();
      }
      normalizedStrokePoint(event) {
        const canvas = this.previewOverlay;
        const metrics = this.currentPreviewMetrics();
        if (!(canvas instanceof HTMLCanvasElement) || !metrics) return null;
        const rect = canvas.getBoundingClientRect();
        const localX = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
        const localY = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
        return {
          x: (localX + metrics.scrollX) / metrics.docWidth,
          y: (localY + metrics.scrollY) / metrics.docHeight
        };
      }
      beginStroke(event) {
        if (!this.drawMode || !this.selectedPath) return;
        if (event.button !== 0) return;
        const point = this.normalizedStrokePoint(event);
        if (!point) return;
        this.activeStroke = {
          id: crypto.randomUUID(),
          file: this.selectedPath,
          type: "stroke",
          points: [point],
          color: this.strokeColor,
          width: this.strokeWidth,
          status: "open",
          severity: "note",
          created: (/* @__PURE__ */ new Date()).toISOString(),
          updated: (/* @__PURE__ */ new Date()).toISOString()
        };
        this.previewOverlay?.setPointerCapture?.(event.pointerId);
        this.renderStrokeOverlay();
      }
      extendStroke(event) {
        if (!this.drawMode || !this.activeStroke) return;
        const point = this.normalizedStrokePoint(event);
        if (!point) return;
        const lastPoint = this.activeStroke.points[this.activeStroke.points.length - 1];
        if (lastPoint && Math.abs(lastPoint.x - point.x) < 1e-3 && Math.abs(lastPoint.y - point.y) < 1e-3) return;
        this.activeStroke.points.push(point);
        this.activeStroke.updated = (/* @__PURE__ */ new Date()).toISOString();
        this.renderStrokeOverlay();
      }
      async finishStroke(event) {
        if (!this.drawMode || !this.activeStroke) return;
        const point = this.normalizedStrokePoint(event);
        if (point) this.extendStroke(event);
        const completedStroke = this.activeStroke;
        this.activeStroke = null;
        if ((completedStroke.points?.length ?? 0) < 1) {
          this.renderStrokeOverlay();
          return;
        }
        const state = this.annotations.get(this.selectedPath) ?? this.emptyAnnotationState();
        state.strokes.push(completedStroke);
        this.annotations.set(this.selectedPath, state);
        await this.persistAnnotations();
        this.renderShell();
        await this.renderCenter();
        this.renderRight();
      }
      cancelStroke() {
        if (!this.activeStroke) return;
        this.activeStroke = null;
        this.renderStrokeOverlay();
      }
      syncSelection() {
        const selection = this.previewFrame?.contentWindow?.getSelection();
        const text = selection?.toString() ?? "";
        if (!text.trim()) return;
      }
      handlePreviewClick(event) {
        const target = event.target;
        const anchor = target?.closest("a");
        if (!anchor) return;
        const href = anchor.getAttribute("href") ?? "";
        if (href.startsWith("#")) return;
        event.preventDefault();
        const indexed = new Set(this.files.map((file) => pathKey(file.path)));
        const { resolveLink: resolveLink2 } = (init_link_resolver(), __toCommonJS(link_resolver_exports));
        const resolved = resolveLink2(this.selectedPath, href, indexed);
        if (resolved.external) {
          void this.handleExternalLink(href);
          return;
        }
        if (resolved.missing || !resolved.targetPath) {
          new import_obsidian3.Notice(`Missing target: ${href}`);
          return;
        }
        void this.openFile(resolved.targetPath);
      }
      async handleExternalLink(href) {
        if (this.settings.allowExternalLinksInWebViewer) {
          window.open(href, "_blank");
          return;
        }
        const electron = require("electron");
        electron.shell.openExternal(href);
      }
      async addHighlight() {
        if (this.drawMode) {
          new import_obsidian3.Notice("Switch back to Browse before creating a text highlight.");
          return;
        }
        const selection = this.previewFrame?.contentWindow?.getSelection();
        const text = selection?.toString() ?? "";
        if (!text.trim()) {
          new import_obsidian3.Notice("Select text first.");
          return;
        }
        const start = this.previewHtml.indexOf(text);
        const selector = buildQuoteSelector(this.previewHtml, Math.max(0, start), Math.max(0, start) + text.length);
        const ann = {
          id: crypto.randomUUID(),
          file: this.selectedPath,
          type: "highlight",
          selector,
          color: "#f5d76e",
          status: "open",
          severity: "note",
          created: (/* @__PURE__ */ new Date()).toISOString(),
          updated: (/* @__PURE__ */ new Date()).toISOString()
        };
        const state = this.annotations.get(this.selectedPath) ?? { highlights: [], comments: [], strokes: [] };
        state.highlights.push(ann);
        this.annotations.set(this.selectedPath, state);
        await this.persistAnnotations();
        new import_obsidian3.Notice("Highlight added.");
      }
      async addComment() {
        const text = window.prompt("Comment text") ?? "";
        if (!text.trim()) return;
        const ann = {
          id: crypto.randomUUID(),
          file: this.selectedPath,
          type: "comment",
          text,
          status: "open",
          severity: "question",
          created: (/* @__PURE__ */ new Date()).toISOString(),
          updated: (/* @__PURE__ */ new Date()).toISOString()
        };
        const state = this.annotations.get(this.selectedPath) ?? { highlights: [], comments: [], strokes: [] };
        state.comments.push(ann);
        this.annotations.set(this.selectedPath, state);
        await this.persistAnnotations();
      }
      async toggleStrokeMode() {
        if (!this.selectedPath) return;
        this.drawMode = !this.drawMode;
        this.activeStroke = null;
        this.renderShell();
        await this.renderCenter();
        this.renderRight();
      }
      async removeLastStroke() {
        const state = this.annotations.get(this.selectedPath) ?? this.emptyAnnotationState();
        if (!state.strokes.length) return;
        state.strokes.pop();
        this.annotations.set(this.selectedPath, state);
        await this.persistAnnotations();
        this.renderShell();
        await this.renderCenter();
        this.renderRight();
      }
      async clearStrokes() {
        const state = this.annotations.get(this.selectedPath) ?? this.emptyAnnotationState();
        if (!state.strokes.length) return;
        if (!window.confirm(`Clear ${state.strokes.length} handwritten mark${state.strokes.length === 1 ? "" : "s"} from this page?`)) return;
        state.strokes = [];
        this.annotations.set(this.selectedPath, state);
        await this.persistAnnotations();
        this.renderShell();
        await this.renderCenter();
        this.renderRight();
      }
      headerStatusText() {
        if (!this.currentRootPath()) return "No folder loaded";
        return `${this.files.length} files indexed${this.selectedPath ? ` \u2022 ${this.selectedTitle()}` : ""}`;
      }
      leftPaneMetaText() {
        if (!this.currentRootPath()) return "Choose a vault folder.";
        return `${this.files.length} files${this.filterText ? ` \u2022 filtered by "${this.filterText}"` : ""}`;
      }
      centerPaneMetaText() {
        if (!this.selectedPath) return "Sandboxed HTML preview";
        const file = this.files.find((item) => item.path === this.selectedPath);
        if (!file) return "Sandboxed HTML preview";
        return `${file.relativePath} \u2022 ${file.anchors.length} anchors \u2022 ${file.missingLinks.length} missing links`;
      }
      rightPaneMetaText() {
        if (!this.selectedPath) return "Notes, annotations, and exports";
        const state = this.annotations.get(this.selectedPath) ?? { highlights: [], comments: [], strokes: [] };
        return `${state.highlights.length} highlights \u2022 ${state.comments.length} comments \u2022 ${state.strokes.length} strokes`;
      }
      isTabActive(index) {
        return index === 0 && this.activeRightTab === "note" || index === 1 && this.activeRightTab === "annotations" || index === 2 && this.activeRightTab === "changes" || index === 3 && this.activeRightTab === "export";
      }
      async persistAnnotations() {
        if (!this.project) return;
        const store = new AnnotationStore(this.plugin.app, this.project);
        await store.save(this.selectedPath, this.annotations.get(this.selectedPath) ?? { highlights: [], comments: [], strokes: [] });
      }
      async scheduleNoteSave() {
        if (!this.project) return;
        if (this.autosaveHandle) window.clearTimeout(this.autosaveHandle);
        this.autosaveHandle = window.setTimeout(async () => {
          const path4 = new PageNoteStore(this.plugin.app, this.project).notePathFor(this.selectedPath);
          const file = this.plugin.app.vault.getAbstractFileByPath(path4);
          if (file instanceof import_obsidian3.TFile) await this.plugin.app.vault.modify(file, this.notes.get(this.selectedPath) ?? "");
        }, this.settings.autoSaveIntervalMs);
      }
      async exportCurrentPage() {
        if (!this.project) return;
        await this.exportPdf([this.selectedPath]);
      }
      async exportFullFolder() {
        await this.exportPdf(this.files.map((f) => f.path));
      }
      async exportPdf(paths) {
        if (!this.project) return;
        try {
          const files = this.files.filter((f) => paths.includes(f.path));
          if (!files.length) {
            new import_obsidian3.Notice("No HTML pages selected for export.");
            return;
          }
          const html = buildExportHtml({
            options: {
              project: this.project,
              includeSnapshots: this.settings.includeSnapshotsInExports,
              includeMissingWarnings: this.settings.includeMissingWarningsInExports,
              darkTheme: this.settings.pdfTheme === "dark",
              pageSize: this.settings.pdfPageSize
            },
            files,
            notes: this.notes,
            annotations: this.annotations
          });
          const folder = (0, import_obsidian3.normalizePath)(`${this.settings.exportFolder}/projects/${this.project.id}/exports`);
          await ensureVaultFolder(this.plugin.app, folder);
          const stamp = Date.now();
          const htmlPath = (0, import_obsidian3.normalizePath)(`${folder}/export-${stamp}.html`);
          const pdfPath = (0, import_obsidian3.normalizePath)(`${folder}/export-${stamp}.pdf`);
          await this.plugin.app.vault.create(htmlPath, html).catch(async () => {
            const existing = this.plugin.app.vault.getAbstractFileByPath(htmlPath);
            if (existing instanceof import_obsidian3.TFile) await this.plugin.app.vault.modify(existing, html);
          });
          const fs = require("node:fs/promises");
          const adapter = this.plugin.app.vault.adapter;
          const basePath = typeof adapter.getBasePath === "function" ? adapter.getBasePath() : "";
          const absolutePdfPath = basePath ? `${basePath}/${pdfPath}` : pdfPath;
          await exportHtmlToPdf(html, absolutePdfPath, fs);
          new import_obsidian3.Notice(`Exported ${files.length} page${files.length === 1 ? "" : "s"} to ${pdfPath}`);
        } catch (error) {
          console.error("HTML Review Workbench export failed", error);
          new import_obsidian3.Notice(`Export failed: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      async openPageNote() {
        if (!this.project) return;
        if (!this.selectedPath) {
          new import_obsidian3.Notice("Select an HTML page first.");
          return;
        }
        const noteStore = new PageNoteStore(this.plugin.app, this.project);
        const notePath = await noteStore.ensureNote(this.selectedPath, this.selectedTitle(), this.rootPath);
        const file = this.plugin.app.vault.getAbstractFileByPath(notePath);
        if (file instanceof import_obsidian3.TFile) {
          await this.plugin.app.workspace.getLeaf(true).openFile(file);
          return;
        }
        new import_obsidian3.Notice("Review note could not be opened.");
      }
      async promptAndOpenFolder() {
        await new Promise((resolve) => {
          new FolderModal(this.plugin.app, async (value) => {
            await this.setFolder(value);
            resolve();
          }).open();
        });
      }
      async rebuild() {
        await this.reloadIndex();
      }
      async exportCurrent() {
        await this.exportCurrentPage();
      }
      async exportAll() {
        await this.exportFullFolder();
      }
      async openCurrentNote() {
        await this.openPageNote();
      }
    };
  }
});

// html-review-workbench/src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => HtmlReviewWorkbenchPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// html-review-workbench/src/settings.ts
var DEFAULT_SETTINGS = {
  reviewNotesFolder: "HTML Review Notes",
  exportFolder: "HTML Review Exports",
  allowExternalLinksInWebViewer: false,
  allowTrustedLocalScripts: false,
  pdfPageSize: "Letter",
  pdfTheme: "dark",
  autoSaveIntervalMs: 2500,
  includeSnapshotsInExports: true,
  includeMissingWarningsInExports: true
};

// html-review-workbench/src/main.ts
var HtmlReviewWorkbenchPlugin = class extends import_obsidian4.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULT_SETTINGS;
    this.viewRegistered = false;
  }
  async onload() {
    this.addCommand({
      id: "open-workbench",
      name: "HTML Review Workbench: Open workbench",
      callback: () => this.openWorkbench()
    });
    this.addCommand({
      id: "open-html-folder",
      name: "HTML Review Workbench: Open HTML folder",
      callback: async () => {
        const view = await this.getOrOpenView();
        await view.promptAndOpenFolder();
      }
    });
    this.addCommand({
      id: "export-current-page",
      name: "HTML Review Workbench: Export current page review to PDF",
      callback: async () => {
        const view = await this.getOrOpenView();
        await view.exportCurrent();
      }
    });
    this.addCommand({
      id: "export-full-folder",
      name: "HTML Review Workbench: Export full folder review to PDF",
      callback: async () => {
        const view = await this.getOrOpenView();
        await view.exportAll();
      }
    });
    this.addCommand({
      id: "open-current-page-note",
      name: "HTML Review Workbench: Open current page note",
      callback: async () => {
        const view = await this.getOrOpenView();
        await view.openCurrentNote();
      }
    });
    this.addCommand({
      id: "rebuild-html-tree-index",
      name: "HTML Review Workbench: Rebuild HTML tree index",
      callback: async () => {
        const view = await this.getOrOpenView();
        await view.rebuild();
      }
    });
    this.addRibbonIcon("file", "Open HTML Review Workbench", () => {
      void this.openWorkbench();
    });
    this.addSettingTab(new HtmlReviewSettingTab(this.app, this));
    try {
      await this.loadSettings();
    } catch (error) {
      console.error("HTML Review Workbench settings failed to load", error);
      new import_obsidian4.Notice(`HTML Review Workbench settings failed to load: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.app.workspace.onLayoutReady(() => {
      void (async () => {
        try {
          const view = await this.openWorkbench();
          if (!view.rootPath && this.app.vault.getAbstractFileByPath("HTML Review Test")) {
            await view.setFolder("HTML Review Test");
          }
        } catch (error) {
          console.error("HTML Review Workbench failed to auto-open", error);
        }
      })();
    });
  }
  onunload() {
    this.app.workspace.detachLeavesOfType("html-review-workbench");
  }
  async loadViewModule() {
    return await Promise.resolve().then(() => (init_view(), view_exports));
  }
  async ensureViewRegistered() {
    const viewModule = await this.loadViewModule();
    if (!this.viewRegistered) {
      this.registerView(viewModule.VIEW_TYPE, (leaf) => new viewModule.HtmlReviewWorkbenchView(leaf, this, this.settings));
      this.viewRegistered = true;
    }
    return { VIEW_TYPE: viewModule.VIEW_TYPE };
  }
  async openWorkbench() {
    const { VIEW_TYPE: VIEW_TYPE2 } = await this.ensureViewRegistered();
    const leaf = this.app.workspace.getLeaf(true);
    await leaf.setViewState({ type: VIEW_TYPE2, active: true });
    this.app.workspace.revealLeaf(leaf);
    const viewModule = await this.loadViewModule();
    return leaf.view;
  }
  async getOrOpenView() {
    const { VIEW_TYPE: VIEW_TYPE2 } = await this.ensureViewRegistered();
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE2)[0];
    if (existing) {
      const viewModule = await this.loadViewModule();
      return existing.view;
    }
    return await this.openWorkbench();
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
};
var HtmlReviewSettingTab = class extends import_obsidian4.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "HTML Review Workbench Settings" });
    new import_obsidian4.Setting(containerEl).setName("Default review-notes folder").addText((text) => text.setValue(this.plugin.settings.reviewNotesFolder).onChange(async (value) => {
      this.plugin.settings.reviewNotesFolder = value;
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Default export folder").addText((text) => text.setValue(this.plugin.settings.exportFolder).onChange(async (value) => {
      this.plugin.settings.exportFolder = value;
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Allow loading external links in Obsidian Web viewer").addToggle((toggle) => toggle.setValue(this.plugin.settings.allowExternalLinksInWebViewer).onChange(async (value) => {
      this.plugin.settings.allowExternalLinksInWebViewer = value;
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Allow trusted local HTML scripts").setDesc("Default OFF.").addToggle((toggle) => toggle.setValue(this.plugin.settings.allowTrustedLocalScripts).onChange(async (value) => {
      this.plugin.settings.allowTrustedLocalScripts = value;
      await this.plugin.saveSettings();
    }));
  }
};
//# sourceMappingURL=main.js.map
