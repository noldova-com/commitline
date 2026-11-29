/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import { indexPage } from "@docs-generated/index-page";

describe("The page shell", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("data-nol-theme-mode");
    localStorage.removeItem("noldova-theme");
  });

  it("lets search engines index the site", () => {
    const head = new DOMParser().parseFromString(indexPage, "text/html").head;

    expect(head.querySelectorAll("meta[name=robots]")).toHaveLength(0);
  });

  it.each([["light", "Light"], ["dark", "Dark"], ["system", null], ["Dark", null], [null, null]])(
    "applies a saved noldova-theme of %s before the page renders, as every Noldova site does", (saved, mode) => {
      const script = new DOMParser().parseFromString(indexPage, "text/html").head.querySelector("script:not([src])")?.textContent ?? String();
      const root = document.documentElement;
      root.removeAttribute("data-nol-theme-mode");
      if (Object.isNull(saved))
        localStorage.removeItem("noldova-theme");
      else
        localStorage.setItem("noldova-theme", saved);

      new Function(script)();

      expect(root.getAttribute("data-nol-theme-mode")).toBe(mode);
    });

  it("titles the tab as the home page is titled", () => {
    const head = new DOMParser().parseFromString(indexPage, "text/html").head;

    expect(head.querySelector("title")?.textContent).toBe("Noldova Commitline — Docs");
  });

  it("gives Commitline's icon, the website's, as the favicon, as a 128px PNG and an SVG, and at 512px for a home screen", async () => {
    const head = new DOMParser().parseFromString(indexPage, "text/html").head;
    const icons = [...head.querySelectorAll("link[rel=icon], link[rel=apple-touch-icon]")].map(t => [t.getAttribute("rel"), t.getAttribute("href"), t.getAttribute("type"), t.getAttribute("sizes")]);

    expect(icons).toEqual([
      ["icon", "brand/commitline-icon-128.png", "image/png", "128x128"],
      ["icon", "brand/commitline-icon.svg", "image/svg+xml", null],
      ["apple-touch-icon", "brand/commitline-icon-512.png", null, "512x512"]
    ]);
    const served: string[] = [];
    for (const [, href] of icons) {
      const response = await fetch(new URL(String(href), document.baseURI));
      const bytes = new Uint8Array(await response.arrayBuffer());
      const isPng = new TextDecoder().decode(bytes.subarray(1, 4)) === "PNG";
      const isSvg = new TextDecoder().decode(bytes).includes("<svg");
      served.push(`${href} ${response.status} ${isPng ? "png" : isSvg ? "svg" : "other"}`);
    }

    expect(served).toEqual(["brand/commitline-icon-128.png 200 png", "brand/commitline-icon.svg 200 svg", "brand/commitline-icon-512.png 200 png"]);
  });
});
