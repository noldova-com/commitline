/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { writeFile } from "node:fs/promises";
import path from "node:path";

import { type ElectronApplication, type Locator, type Page, _electron } from "playwright";

export class ScreenshotWindow {
  private static readonly WIDTH: number = 1280;
  private static readonly HEIGHT: number = 800;
  private static readonly SCALE: number = 2;
  private static readonly STILL_TRIES: number = 40;
  private static readonly LOAD_TIMEOUT: number = 60_000;
  private static readonly MODES: readonly ["Light", "Dark"] = ["Light", "Dark"];

  public readonly page: Page;
  private readonly application: ElectronApplication;
  private readonly pictures: string;
  private readonly records: string;
  private readonly only: readonly string[];

  private constructor(application: ElectronApplication, page: Page, pictures: string, records: string, only: readonly string[]) {
    this.application = application;
    this.page = page;
    this.pictures = pictures;
    this.records = records;
    this.only = only;
  }

  public static async launchAsync(executable: string, appPackage: string, data: string, home: string, environment: NodeJS.ProcessEnv, folders: readonly [pictures: string, records: string], only: readonly string[]): Promise<ScreenshotWindow> {
    const application = await _electron.launch({
      executablePath: executable,
      args: [appPackage, `--data-dir=${path.join(data, "data")}`, `--device-dir=${path.join(data, "device")}`, "--disable-gpu", "--force-color-profile=srgb", "-ApplePersistenceIgnoreState", "YES"],
      cwd: path.dirname(path.dirname(appPackage)),
      env: { ...environment, HOME: home, GIT_CONFIG_NOSYSTEM: "1" }
    });
    const page = await application.firstWindow();
    await application.evaluate(({ BrowserWindow }, [width, height]) => BrowserWindow.getAllWindows()[0]?.setContentSize(width, height), [ScreenshotWindow.WIDTH, ScreenshotWindow.HEIGHT]);
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setDeviceMetricsOverride", { width: ScreenshotWindow.WIDTH, height: ScreenshotWindow.HEIGHT, deviceScaleFactor: ScreenshotWindow.SCALE, mobile: false });
    const [pictures, records] = folders;
    return new ScreenshotWindow(application, page, pictures, records, only);
  }

  public wants(name: string): boolean {
    return this.only.length === 0 || this.only.some(t => name.startsWith(t));
  }

  public async takeAsync(name: string, part: Locator | null = null, keepFocus: boolean = false, restore: () => Promise<void> = async () => undefined): Promise<void> {
    if (!this.wants(name))
      return;
    await this.page.waitForFunction(() => ![...document.querySelectorAll("body *")].some(t => t.childElementCount === 0 && (t.textContent ?? "").trim().startsWith("Reading ") && t.checkVisibility({ visibilityProperty: true }) && t.getBoundingClientRect().width > 0), null, { timeout: ScreenshotWindow.LOAD_TIMEOUT });
    await restore();
    await this.settleAsync(keepFocus);
    await this.checkTabStripsAsync(name);
    await writeFile(path.join(this.records, `${name}.txt`), `${await this.page.locator("body").ariaSnapshot()}\n`);
    for (const mode of ScreenshotWindow.MODES) {
      await this.modeAsync(mode);
      await restore();
      await this.settleAsync(keepFocus);
      const file = path.join(this.pictures, `${name}${mode === "Dark" ? "-dark" : ""}.png`);
      const still = await this.waitStillAsync(part, `${name}${mode === "Dark" ? "-dark" : ""}`);
      await writeFile(file, still);
    }
    await this.modeAsync("Light");
  }

  public async chooseFolderAsync(folder: string): Promise<void> {
    await this.application.evaluate(({ dialog }, value) => {
      dialog.showOpenDialog = async () => await Promise.resolve({ canceled: false, filePaths: [value] });
    }, folder);
  }

  public async resetAsync(): Promise<void> {
    await this.runCommandAsync("Reset the layout", "desktop.resetLayout");
    await this.page.getByRole("separator", { name: "Resize the left dock" }).waitFor();
    await this.page.getByRole("separator", { name: "Resize the right dock" }).waitFor();
    const welcome = this.page.getByRole("button", { name: "Open repository…", exact: true });
    for (let group = 0; group < ScreenshotWindow.STILL_TRIES && !await welcome.isVisible(); group++) {
      if (!await this.markDocumentTabAsync())
        break;
      const tab = this.page.locator("[data-screenshot-document]");
      await tab.click({ button: "right" });
      await this.page.getByRole("menuitem", { name: "Close all", exact: true }).click();
      await tab.waitFor({ state: "detached" });
    }
    await welcome.waitFor();
    await this.page.getByRole("tab", { name: "Workspaces", exact: true }).click();
    await this.page.getByRole("button", { name: "New workspace", exact: true }).waitFor();
  }

  private async runCommandAsync(text: string, command: string): Promise<void> {
    const search = this.page.getByRole("listbox", { name: "Search commands and settings" });
    await this.page.keyboard.press("ControlOrMeta+Shift+KeyP");
    const field = this.page.getByRole("combobox", { name: /^Search / });
    await field.fill(`>${text}`);
    const option = search.getByRole("option").first().and(search.locator(`[data-item='desktop.commands/${command}']`));
    await option.click();
    await search.waitFor({ state: "detached" });
  }

  private async markDocumentTabAsync(): Promise<boolean> {
    return await this.page.evaluate(() => {
      const edge = (name: string): DOMRect | null => [...document.querySelectorAll("[role='separator']")].find(t => t.getAttribute("aria-label") === name)?.getBoundingClientRect() ?? null;
      const left = edge("Resize the left dock")?.right ?? 0;
      const right = edge("Resize the right dock")?.left ?? window.innerWidth;
      const tab = [...document.querySelectorAll("[role='tab']")].find(t => {
        const box = t.getBoundingClientRect();
        return box.width > 0 && box.left >= left && box.right <= right;
      });
      tab?.setAttribute("data-screenshot-document", "");
      return !Object.is(tab, undefined);
    });
  }

  public async openAsync(folder: string): Promise<Locator> {
    await this.chooseFolderAsync(folder);
    await this.page.keyboard.press("Meta+o");
    const history = this.page.getByRole("tabpanel", { name: path.basename(folder) });
    await history.waitFor();
    return history;
  }

  public async hideLeftDockAsync(): Promise<void> {
    await this.page.getByRole("button", { name: "Hide the left dock" }).last().click();
    await this.page.getByRole("toolbar", { name: "Left dock views" }).waitFor();
  }

  public async recordAsync(name: string): Promise<void> {
    await this.page.screenshot({ path: path.join(this.records, `${name}.png`) });
    await writeFile(path.join(this.records, `${name}.txt`), `${await this.page.locator("body").ariaSnapshot()}\n`);
  }

  public async closeAsync(): Promise<void> {
    await this.application.close();
  }

  private async settleAsync(keepFocus: boolean): Promise<void> {
    await this.page.mouse.move(0, 0);
    if (!keepFocus)
      await this.page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur();
      });
  }

  private async checkTabStripsAsync(name: string): Promise<void> {
    const cut = await this.page.evaluate(() => {
      const found: string[] = [];
      for (const list of document.querySelectorAll("[role='tablist']")) {
        if (!(list instanceof HTMLElement) || Object.is(list.offsetParent, null))
          continue;
        for (const strip of [list, list.parentElement]) {
          if (strip instanceof HTMLElement && getComputedStyle(strip).overflowX !== "visible" && (strip.scrollWidth > strip.clientWidth + 1 || strip.scrollLeft > 0))
            found.push((strip.textContent ?? "").trim());
        }
      }
      return found;
    });
    if (cut.length > 0)
      throw new Error(`${name}: a tab strip doesn't fit its group: ${cut.join("; ")}`);
  }

  private async modeAsync(mode: "Light" | "Dark"): Promise<void> {
    await this.page.evaluate(async value => {
      const bridge = (globalThis as unknown as { desktop: { request(method: string, payload: unknown): Promise<unknown> } }).desktop;
      await bridge.request("desktop.setSetting", { name: "desktop.mode", value });
    }, mode);
    await this.page.waitForFunction(value => getComputedStyle(document.documentElement).colorScheme.includes(value), mode.toLowerCase());
    await this.page.evaluate(async () => {
      await document.fonts.ready;
    });
  }

  private async waitStillAsync(part: Locator | null, name: string): Promise<Buffer> {
    const shoot = async (): Promise<Buffer> => Object.isNull(part) ? await this.page.screenshot({ animations: "disabled" }) : await part.screenshot({ animations: "disabled" });
    let last = await shoot();
    for (let tried = 0; tried < ScreenshotWindow.STILL_TRIES; tried++) {
      const next = await shoot();
      if (next.equals(last))
        return next;
      if (tried === ScreenshotWindow.STILL_TRIES - 1) {
        await writeFile(path.join(this.records, `${name}-changing-1.png`), last);
        await writeFile(path.join(this.records, `${name}-changing-2.png`), next);
      }
      last = next;
    }
    throw new Error(`The window kept changing over ${ScreenshotWindow.STILL_TRIES} screenshots.`);
  }
}
