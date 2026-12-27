/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright";

import { SocialCardParts } from "./social-card-parts.ts";

export class SocialCard {
  public static readonly CARD: string = "src/noldova.commitline.docs/public/assets/commitline-docs-social-2.png";
  public static readonly WIDTH: number = 1200;
  public static readonly HEIGHT: number = 630;
  public static readonly SCALE: number = 2;
  private static readonly BRAND: readonly string[] = ["src", "noldova.commitline.docs", "node_modules", "@noldova", "brand"];
  private static readonly GLYPH: string = "icons/commitline-glyph-on-light.svg";
  private static readonly WORDMARK: string = "logos/commitline-wordmark-on-light.svg";
  private static readonly WINDOW: string = "src/noldova.commitline.docs/screenshots/social-card-window.png";
  private static readonly KIT: readonly string[] = ["src", "noldova.commitline.docs", "node_modules", "@noldova", "ui.components.angular", "styles"];
  private static readonly KIT_STYLES: readonly string[] = ["fonts.css", "theme.css"];
  private static readonly PAGE: string = "_build/social-card/card.html";

  private readonly root: string;

  public constructor(root: string) {
    this.root = root;
  }

  public static html(parts: SocialCardParts): string {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${parts.styles.map(t => `<link rel="stylesheet" href="${t}">`).join(String.empty)}
<style>
  body { margin: 0; width: ${SocialCard.WIDTH}px; height: ${SocialCard.HEIGHT}px; position: relative; overflow: hidden; background: var(--nol-window); color: var(--nol-text); font-family: "Noldova Sans", sans-serif; }
  .mark { position: absolute; left: 60px; top: 58px; display: flex; align-items: center; gap: 16px; }
  .mark img { display: block; }
  .glyph { height: 44px; }
  .wordmark { height: 30px; }
  .docs { position: absolute; left: 60px; top: 180px; margin: 0; font-family: "Noldova Mono", monospace; font-size: 20px; letter-spacing: 0.08em; color: var(--nol-accent); }
  h1 { position: absolute; left: 60px; top: 220px; margin: 0; font-size: 46px; line-height: 1.08; font-weight: 600; letter-spacing: -0.01em; }
  h1 span { color: var(--nol-accent); }
  .platforms { position: absolute; left: 60px; top: 392px; margin: 0; font-size: 22px; color: var(--nol-text-muted); }
  .address { position: absolute; left: 60px; bottom: 54px; margin: 0; font-size: 20px; }
  .window { position: absolute; right: 0; top: 0; width: 700px; height: ${SocialCard.HEIGHT}px; }
</style>
</head>
<body>
<div class="mark"><img class="glyph" alt="" src="${parts.glyph}"><img class="wordmark" alt="Commitline" src="${parts.wordmark}"></div>
<p class="docs">DOCS</p>
<h1>From install to your<br>first commit,<br><span>and back.</span></h1>
<p class="platforms">For Windows, macOS and Linux.</p>
<p class="address">commitline.noldova.dev</p>
<img class="window" alt="" src="${parts.window}">
</body>
</html>
`;
  }

  public async drawAsync(): Promise<void> {
    const brand = path.join(this.root, ...SocialCard.BRAND);
    const kit = path.join(this.root, ...SocialCard.KIT);
    const parts: SocialCardParts = new SocialCardParts(
      await this.dataUrlAsync(path.join(brand, ...SocialCard.GLYPH.split("/")), "image/svg+xml"),
      SocialCard.KIT_STYLES.map(t => pathToFileURL(path.join(kit, t)).href),
      await this.dataUrlAsync(path.join(this.root, ...SocialCard.WINDOW.split("/")), "image/png"),
      await this.dataUrlAsync(path.join(brand, ...SocialCard.WORDMARK.split("/")), "image/svg+xml")
    );
    const page = path.join(this.root, ...SocialCard.PAGE.split("/"));
    await mkdir(path.dirname(page), { recursive: true });
    await writeFile(page, SocialCard.html(parts));
    const browser = await chromium.launch();
    try {
      const tab = await browser.newPage({ viewport: { width: SocialCard.WIDTH, height: SocialCard.HEIGHT }, deviceScaleFactor: SocialCard.SCALE, colorScheme: "light" });
      await tab.goto(pathToFileURL(page).href);
      await tab.evaluate("Promise.all([document.fonts.ready, ...[...document.images].map(t => t.decode())])");
      await writeFile(path.join(this.root, ...SocialCard.CARD.split("/")), await tab.screenshot({ clip: { x: 0, y: 0, width: SocialCard.WIDTH, height: SocialCard.HEIGHT } }));
    }
    finally {
      await browser.close();
    }
  }

  private async dataUrlAsync(file: string, type: string): Promise<string> {
    return `data:${type};base64,${(await readFile(file)).toString("base64")}`;
  }
}

if (import.meta.main)
  await new SocialCard(path.resolve(import.meta.dirname, "../../..")).drawAsync();
