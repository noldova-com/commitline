/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import { releasedVersion } from "@docs-generated/release";

import { routes } from "../../../src/app/app.routes";
import { DocsCatalog } from "../../../src/app/models/docs-catalog";
import type { DocsPage } from "../../../src/app/models/docs-page";
import { Resources } from "../../../src/resources";

describe("The documentation's pages", () => {
  const siteLinks = /\]\((https:\/\/commitline\.noldova\.dev\/[^)\s]*)\)/gu;

  const textOf = (file: string): string => DocsCatalog.pages.find(t => t.file === file)?.text ?? String.empty;

  it("finds an in-site link on the site's pages, and every one leads to a page of the catalog", () => {
    const paths = new Set(routes.map(t => t.path));
    const linksOf = (page: DocsPage): string[] => [...page.text.matchAll(siteLinks)].map(t => String(t[1]));
    const links = DocsCatalog.pages.flatMap(t => linksOf(t));
    const pathOf = (link: string): string => link.slice(Resources.siteLink.length).replace(/#.*$/u, String()).replace(/\/$/u, String());

    expect(links.length).toBeGreaterThan(0);
    expect(links.filter(t => !paths.has(pathOf(t)))).toEqual([]);
    expect(DocsCatalog.pages.filter(t => t.file === "home").flatMap(t => linksOf(t))).toContain(`${Resources.siteLink}undo`);
  });

  it("gives every page the site's address, so a link to another page of the site opens in place", () => {
    expect(routes.length).toBe(DocsCatalog.pages.length);
    expect(routes.filter(t => t.data?.["siteHref"] !== Resources.siteLink).map(t => t.path)).toEqual([]);
  });

  it("lists every release on Changelog newest first, the released version at its top, each under its version's heading with its date, and links Commitline's releases on GitHub", () => {
    const notes = textOf("changelog");
    const releases = [...notes.matchAll(/^## (.+)\n\n(.*)$/gmu)];
    const versions = releases.map(t => String(t[1]));
    const dates = releases.map(t => String(t[2]));
    const newest = (a: string, b: string): number => b.localeCompare(a, "en", { numeric: true });

    expect([versions[0] ?? String.empty, notes.match(/^## /gmu)?.length ?? 0]).toEqual([releasedVersion, versions.length]);
    expect(versions).toEqual([...versions].sort(newest));
    expect(dates.filter(t => !/^\*[A-Z][a-z]+ \d{1,2}, \d{4}\*$/u.test(t))).toEqual([]);
    expect(notes.includes("](https://github.com/noldova-com/downloads/releases)")).toBe(true);
  });

  it("says on Changelog that no version is out yet, linking Download, only while CHANGELOG.md names no release", () => {
    const isReleased = (version: string): boolean => version !== String.empty;
    const notes = textOf("changelog");

    expect([notes.includes("Commitline's first version isn't out yet.\nIts changes will be listed here, newest first."), notes.includes(`](${Resources.downloadLink})`)]).toEqual([!isReleased(releasedVersion), true]);
  });

  it("leaves no page's link to another page, or to a section of its own, as a relative address the site can't open", () => {
    expect(DocsCatalog.pages.filter(t => /\]\((?:[a-z0-9-]+\.md[#)]|#)/u.test(t.text)).map(t => t.file)).toEqual([]);
  });
});
