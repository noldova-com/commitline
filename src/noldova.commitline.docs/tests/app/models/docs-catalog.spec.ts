/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { pageFiles } from "@docs-generated/pages";

import { routes } from "../../../src/app/app.routes";
import { DocsGroup } from "../../../src/app/enums/docs-group";
import { DocsException } from "../../../src/app/exceptions/docs.exception";
import { DocsCatalog } from "../../../src/app/models/docs-catalog";
import { DocsEntry } from "../../../src/app/models/docs-entry";
import { DocsPageText } from "../../../src/app/models/docs-page-text";
import { DocsSearchIndex } from "../../../src/app/models/docs-search-index";

describe("DocsCatalog", () => {
  it("gives each page of the catalog a Markdown file under src/pages, and each Markdown file a page", () => {
    const files = pageFiles.map(t => t.name);
    const pages = DocsCatalog.pages.map(t => t.file);

    expect(pages.filter(t => !files.includes(t))).toEqual([]);
    expect(files.filter(t => !pages.includes(t))).toEqual([]);
    expect(new Set(pages).size).toBe(pages.length);
  });

  it("titles each page as its Markdown file's first heading does, and gives the page that heading's text without it", () => {
    expect(DocsCatalog.pages.map(t => [t.file, t.title])).toEqual(DocsCatalog.pages.map(t => [t.file, pageFiles.find(u => u.name === t.file)?.title]));
    expect(DocsCatalog.pages.filter(t => t.text.startsWith("# ") || t.text.trim() === String()).map(t => t.file)).toEqual([]);
  });

  it("names each page's file for its address, and the home page's home.md", () => {
    expect(DocsCatalog.pages.filter(t => t.file !== DocsCatalog.home.file && t.file !== t.path).map(t => t.file)).toEqual([]);
    expect([DocsCatalog.home.file, DocsCatalog.home.path, DocsCatalog.home.link]).toEqual(["home", "", "/"]);
  });

  it("gives every page an address of its own", () => {
    const links = DocsCatalog.pages.map(t => t.link);

    expect(new Set(links).size).toBe(links.length);
    expect(links).toEqual(["/", "/getting-started", "/install", "/window", "/open-repository", "/dashboard", "/across-repositories", "/committing", "/discard", "/history",
      "/sync", "/branches", "/stashes", "/undo", "/merges", "/conflicts", "/rebase", "/accounts", "/github", "/azure-devops", "/work-items", "/terminal", "/settings",
      "/shortcuts", "/command-line", "/privacy", "/troubleshooting", "/faq", "/licences", "/changelog", "/website-privacy"]);
  });

  it("menus every page once, in the catalog's order, in groups that each hold a page", () => {
    expect(DocsCatalog.menuGroups.map(t => t.label)).toEqual(["Start", "Your repositories", "Everyday Git", "Merging and rebasing", "GitHub and Azure DevOps", "Reference"]);
    expect(DocsCatalog.menuGroups.every(t => t.pages.length > 0)).toBe(true);
    expect(DocsCatalog.menuGroups.flatMap(t => t.pages)).toEqual(DocsCatalog.pages);
  });

  it("plans 31 entries, each with an address of its own, all written, and makes a page of each whose Markdown file is written, in the entries' order", () => {
    const paths = DocsCatalog.entries.map(t => t.path);
    const written = DocsCatalog.entries.filter(t => pageFiles.some(u => u.name === t.file));

    expect([paths.length, new Set(paths).size]).toEqual([31, 31]);
    expect(DocsCatalog.pages.map(t => t.file)).toEqual(written.map(t => t.file));
    expect(DocsCatalog.entries.filter(t => !t.isWritten)).toEqual([]);
    expect(new DocsEntry("No such page", "no-such-page", DocsGroup.Reference).isWritten).toBe(false);
    expect([DocsCatalog.home.link, DocsCatalog.changelog.link]).toEqual(["/", "/changelog"]);
  });

  it("titles the home page's tab Noldova Commitline, a dash, and Docs, and each other page's Noldova Commitline, a dash, and its title", () => {
    expect(routes.filter(t => ["", "undo"].includes(t.path ?? String())).map(t => [t.path, t.title])).toEqual([["", "Noldova Commitline — Docs"], ["undo", "Noldova Commitline — Undo"]]);
  });

  it("refuses a page whose Markdown file is missing, naming the file", () => {
    expect(() => DocsPageText.of("no-such-page")).toThrow(new DocsException("No Markdown file under src/pages is named no-such-page.md."));
  });
});

describe("DocsSearchIndex", () => {
  it("finds nothing for an empty or blank query", () => {
    expect([DocsSearchIndex.catalog.search(String()), DocsSearchIndex.catalog.search("   ")]).toEqual([[], []]);
  });

  it("finds a page by its title or its menu group's name first, then by its second- or third-level headings, whatever the case", () => {
    const start = DocsCatalog.pages.filter(t => t.group === DocsGroup.Start).map(t => t.title);

    expect([DocsSearchIndex.catalog.search(" Install ")[0], DocsSearchIndex.catalog.search("check your DOWNLOAD")[0]].map(t => [t?.page.title, t?.heading])).toEqual([["Install", null],
      ["Install", "Check your download"]]);
    expect(DocsSearchIndex.catalog.search("START").slice(0, start.length).map(t => t.page.title)).toEqual(start);
  });
});
