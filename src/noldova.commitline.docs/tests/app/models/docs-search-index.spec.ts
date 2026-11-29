/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { DocsGroup } from "../../../src/app/enums/docs-group";
import { DocsCatalog } from "../../../src/app/models/docs-catalog";
import { DocsOutline } from "../../../src/app/models/docs-outline";
import { DocsPage } from "../../../src/app/models/docs-page";
import { DocsSearchIndex } from "../../../src/app/models/docs-search-index";

describe("DocsSearchIndex", () => {
  const titles = (query: string): readonly string[] => DocsSearchIndex.catalog.search(query).map(t => t.page.title);

  it("finds nothing for an empty or blank query", () => {
    expect(DocsSearchIndex.catalog.search("")).toEqual([]);
    expect(DocsSearchIndex.catalog.search("   ")).toEqual([]);
  });

  it.each(["Install", "  install ", "INST", "Check your download"])("finds the Install page by %s", query => {
    expect(titles(query)).toContain("Install");
  });

  it("finds nothing for a word no page holds", () => {
    expect(DocsSearchIndex.catalog.search("zzzz-no-such-term")).toEqual([]);
  });

  it("finds a word only the text holds, at its section, with the section's heading, a link to it and the hit marked", () => {
    const [result, ...others] = DocsSearchIndex.catalog.search("SHA256");

    expect(others).toEqual([]);
    expect([result?.page.title, result?.heading, result?.fragment, result?.link]).toEqual(["Install", "Check your download", "check-your-download", "/install#check-your-download"]);
    expect(result?.snippet.filter(t => t.isMatch).map(t => t.text)).toEqual(["sha256"]);
  });

  it("matches every word, in any order, within one section", () => {
    const [first] = DocsSearchIndex.catalog.search("push force");

    expect(titles("push force")).toEqual(titles("force push"));
    expect([first?.page.title, first?.heading]).toEqual(["Fetch, pull and push", "Force push"]);
  });

  it("puts the pages whose title holds every word first, in the menu's order, linked to the page's top", () => {
    const results = DocsSearchIndex.catalog.search("install");

    expect([results[0]?.page.title, results[0]?.heading, results[0]?.link]).toEqual(["Install", null, "/install"]);
    expect(results.filter(t => t.page.title === "Install")).toHaveLength(1);
  });

  it("lists each page once", () => {
    const pages = DocsSearchIndex.catalog.search("the").map(t => t.page);

    expect(new Set(pages).size).toBe(pages.length);
  });

  it("splits every page into its opening and its second- and third-level sections, each linked by the id its outline gives the heading", () => {
    const install = DocsSearchIndex.catalog.sections.filter(t => t.page.file === "install");
    const fragments = DocsCatalog.pages.map(page => DocsSearchIndex.catalog.sections.filter(t => t.page === page && !Object.isNull(t.fragment)).map(t => t.fragment));

    expect(new Set(DocsSearchIndex.catalog.sections.map(t => t.page))).toEqual(new Set(DocsCatalog.pages));
    expect(install.map(t => t.heading)).toEqual([null, "What you need", "Windows", "macOS", "Linux", "Check your download", "Updates"]);
    expect(install.slice(1).every(t => t.fragment === DocsOutline.idOf(t.heading ?? ""))).toBe(true);
    expect(fragments.every(t => new Set(t).size === t.length)).toBe(true);
    expect(DocsSearchIndex.catalog.sections.find(t => t.heading === "1. Check your Git")?.fragment).toBe("1-check-your-git");
  });

  it("keeps the Markdown out of the text it searches: no links, images, emphasis, code marks or table rules", () => {
    expect(DocsSearchIndex.catalog.sections.filter(t => /\]\(|!\[|\*\*|`|\|\s*-{3}|^#/u.test(t.text)).map(t => `${t.page.file}#${t.fragment ?? ""}`)).toEqual([]);
  });

  it("cuts the snippet at spaces a little before the first hit, with an ellipsis where the text goes on", () => {
    const snippet = DocsSearchIndex.catalog.search("overwrite")[0]?.snippet.map(t => t.text).join("") ?? "";

    expect(snippet.startsWith("…")).toBe(true);
    expect(snippet.endsWith("…")).toBe(true);
    expect(snippet.length).toBeLessThanOrEqual(200);
    expect(snippet.toLowerCase()).toContain("overwrite");
  });

  it("keeps a line starting # inside a code block as the section's text, and gives a page with no text an empty snippet", () => {
    const code = new DocsPage("Code", "code", DocsGroup.Reference, "code", "# Code\n\n## Shell\n\n```sh\n# a comment\n```\n");
    const blank = new DocsPage("Blank", "blank", DocsGroup.Reference, "blank", "# Blank\n");
    const index = new DocsSearchIndex([code, blank]);

    expect(index.sections.filter(t => t.page === code).map(t => t.text)).toEqual(["", "# a comment"]);
    expect(index.search("blank").map(t => [t.page, t.snippet.map(u => u.text).join(String())])).toEqual([[blank, String()]]);
  });
});
