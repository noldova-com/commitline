/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { provideMarkdown } from "@noldova/ui.components.angular/markdown";

import { DocsPageComponent } from "../../../../src/app/components/docs-page/docs-page.component";
import { DocsGroup } from "../../../../src/app/enums/docs-group";
import { DocsPage } from "../../../../src/app/models/docs-page";
import { DocsFixture } from "../../../fixtures/docs.fixture";
import { EmulatedMediaFixture } from "../../../fixtures/emulated-media.fixture";

describe("DocsPageComponent", () => {
  const renderAsync = async (text: string): Promise<HTMLElement> => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideMarkdown()] });
    const fixture = TestBed.createComponent(DocsPageComponent);
    fixture.componentRef.setInput("page", new DocsPage("Shots", "shots", DocsGroup.Start, "shots", text));
    await fixture.whenStable();
    return DocsFixture.host(fixture);
  };

  const shots = (host: HTMLElement): readonly string[][] => DocsFixture.all(host, "img").map(t => [String(t.getAttribute("src")), t.className]);
  const shown = (host: HTMLElement): readonly string[] => DocsFixture.all(host, "img").filter(t => getComputedStyle(t).display !== "none").map(t => String(t.getAttribute("src")));

  afterEach(async () => {
    await EmulatedMediaFixture.resetAsync();
    await DocsFixture.resetAsync();
  });

  it("gives a screenshot its dark twin beside it, and marks a twin that fails to load missing", async () => {
    const host = await renderAsync("![A shot](/screenshots/a-shot.png)");
    await DocsFixture.untilAsync(() => expect(shots(host)).toEqual([
      ["/screenshots/a-shot.png", "nol-docs-shot nol-docs-shot-light"],
      ["/screenshots/a-shot-dark.png", "nol-docs-shot nol-docs-shot-dark"]
    ]));

    DocsFixture.one(host, ".nol-docs-shot-dark").dispatchEvent(new Event("error"));

    expect(shots(host)).toEqual([
      ["/screenshots/a-shot.png", "nol-docs-shot nol-docs-shot-light"],
      ["/screenshots/a-shot-dark.png", "nol-docs-shot nol-docs-shot-dark nol-docs-shot-missing"]
    ]);
  });

  it("shows the dark twin alone on a dark page, and the light screenshot in its place once the twin fails to load", async () => {
    DocsFixture.setMode("Dark");
    const host = await renderAsync("![A shot](/screenshots/a-shot.png)");
    await DocsFixture.untilAsync(() => expect(shown(host)).toEqual(["/screenshots/a-shot-dark.png"]));

    DocsFixture.one(host, ".nol-docs-shot-dark").dispatchEvent(new Event("error"));

    expect(shown(host)).toEqual(["/screenshots/a-shot.png"]);
  });

  it.each([[null, "/screenshots/a-shot-dark.png"], ["Light", "/screenshots/a-shot.png"]])(
    "under a dark system, with the mode %s, shows %s alone", async (mode, source) => {
      await EmulatedMediaFixture.emulateAsync("prefers-color-scheme", "dark");
      DocsFixture.setMode(mode);
      const host = await renderAsync("![A shot](/screenshots/a-shot.png)");

      await DocsFixture.untilAsync(() => expect(shown(host)).toEqual([source]));
    });

  it.each([["![A drawing](/brand/drawing.svg)", "/brand/drawing.svg"], ["![A mark](/brand/mark.png)", "/brand/mark.png"],
    ["![A dark shot](/screenshots/a-shot-dark.png)", "/screenshots/a-shot-dark.png"]])(
    "gives %s, which is not a light screenshot, no dark twin", async (text, source) => {
      const host = await renderAsync(text);

      await DocsFixture.untilAsync(() => expect(shots(host)).toEqual([[source, "nol-docs-shot nol-docs-shot-light"]]));
    });
});
