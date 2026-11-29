/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { type ComponentFixture, TestBed } from "@angular/core/testing";
import type { JsonValue } from "@noldova/context.json";
import { WindowPartTokens } from "@noldova/desktop.window";
import { FakeWindowPartContext } from "@noldova/desktop.window/testing";
import { GitRecentRepositories } from "@noldova/git.window";

import { WelcomeComponent } from "../../../../src/app/components/welcome/welcome.component";
import { Wait } from "../../../fixtures/wait.fixture";

describe("WelcomeComponent", () => {
  const folders: ReadonlySet<string> = new Set(["/work/first", `/work/${"a-long-folder-name-".repeat(8)}second`]);
  let context: FakeWindowPartContext;
  let ran: [string, JsonValue | undefined][];

  const render = (width: string): ComponentFixture<WelcomeComponent> => {
    TestBed.configureTestingModule({ imports: [WelcomeComponent], providers: [{ provide: WindowPartTokens.context, useValue: context }] });
    const fixture: ComponentFixture<WelcomeComponent> = TestBed.createComponent(WelcomeComponent);
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = width;
    host.style.height = "40rem";
    document.body.append(host);
    fixture.detectChanges();
    return fixture;
  };
  const host = (fixture: ComponentFixture<WelcomeComponent>): HTMLElement => fixture.nativeElement;
  const buttons = (fixture: ComponentFixture<WelcomeComponent>): HTMLButtonElement[] => [...host(fixture).querySelectorAll("button")];
  const rem = (pixels: number): number => Math.round(pixels / Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 100) / 100;

  beforeEach(() => {
    context = new FakeWindowPartContext();
    ran = [];
    context.answer("runCommandAsync", async (name, commandArguments) => {
      ran.push([name, commandArguments]);
      return await Promise.resolve(null);
    });
  });

  afterEach(() => {
    GitRecentRepositories.forget(folders);
  });

  it("offers only Open repository… before any repository was opened", () => {
    const fixture: ComponentFixture<WelcomeComponent> = render("60rem");

    expect([host(fixture).querySelector("h1")?.textContent, host(fixture).querySelector("h2"), buttons(fixture).map(t => t.textContent.trim())])
      .toEqual(["Commitline", null, ["folder_openOpen repository…"]]);
  });

  it("runs Open repository… through its command", async () => {
    const fixture: ComponentFixture<WelcomeComponent> = render("60rem");
    buttons(fixture)[0]?.click();

    await Wait.until(() => expect(ran).toEqual([["commitline.openRepository", undefined]]));
  });

  it("lists the recent repositories, last opened first, each by its name and folder", () => {
    for (const folder of [...folders].reverse())
      GitRecentRepositories.remember(folder);
    const fixture: ComponentFixture<WelcomeComponent> = render("60rem");
    const rows: string[][] = buttons(fixture).slice(1).map(t => [...t.querySelectorAll("span")].map(s => s.textContent));

    expect(rows).toEqual([
      ["Dashboard", "Each one's branch, sync and changes side by side"],
      ...[...folders].map(t => [GitRecentRepositories.nameOf(t), t])
    ]);
    expect(buttons(fixture).slice(2).map(t => t.title)).toEqual([...folders]);
  });

  it("opens the dashboard and a recent repository's history through the Git module's commands", async () => {
    GitRecentRepositories.remember("/work/first");
    const fixture: ComponentFixture<WelcomeComponent> = render("60rem");
    buttons(fixture)[1]?.click();
    buttons(fixture)[2]?.click();

    await Wait.until(() => expect(ran).toEqual([["git.openWorkspace", { id: null }], ["git.openHistory", { folder: "/work/first" }]]));
  });

  it.each([
    { space: "a wide window", width: "60rem", column: 30 },
    { space: "a window narrower than the column", width: "20rem", column: 20 }
  ])("centres a column of at most 30rem in $space, its rows as wide as it and a long folder cut short inside its row", ({ width, column }) => {
    for (const folder of [...folders].reverse())
      GitRecentRepositories.remember(folder);
    const fixture: ComponentFixture<WelcomeComponent> = render(width);
    const outer: DOMRect = host(fixture).getBoundingClientRect();
    const welcome: DOMRect = host(fixture).querySelector(".welcome")?.getBoundingClientRect() ?? expect.unreachable();
    const rows: DOMRect[] = buttons(fixture).slice(1).map(t => t.getBoundingClientRect());
    const paths: HTMLElement[] = [...host(fixture).querySelectorAll<HTMLElement>(".path")];
    const inset: number = Number.parseFloat(getComputedStyle(host(fixture).querySelector(".welcome") ?? document.body).paddingLeft);

    expect([rem(welcome.width), rem(welcome.left - outer.left), rem(outer.right - welcome.right)])
      .toEqual([column, rem((outer.width - welcome.width) / 2), rem((outer.width - welcome.width) / 2)]);
    expect(rows.map(t => [rem(t.left - welcome.left), rem(welcome.right - t.right)])).toEqual(rows.map(() => [rem(inset), rem(inset)]));
    expect(paths.map(t => t.getBoundingClientRect().right <= (t.parentElement?.getBoundingClientRect().right ?? 0))).toEqual(paths.map(() => true));
    expect(paths.at(-1)?.scrollWidth).toBeGreaterThan(paths.at(-1)?.clientWidth ?? 0);
  });
});
