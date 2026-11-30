/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { watch } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Locator, Page } from "playwright";

import { ExamplePerson } from "./example-person.ts";
import { ExampleProjects } from "./example-projects.ts";
import type { ScreenshotWindow } from "./screenshot-window.ts";

export class ScreenshotScenes {
  private static readonly LAST_COMMIT: RegExp = /Plan kale and the harvest weeks/;
  private static readonly TRIAL_COMMIT: RegExp = /Capitalise the seed names/;
  private static readonly PREDICTED: RegExp = /^Revert (applies cleanly|would conflict)/;
  private static readonly FETCH_TIMEOUT: number = 30_000;

  private readonly window: ScreenshotWindow;
  private readonly projects: ExampleProjects;
  private readonly records: string;
  private readonly page: Page;
  private readonly missing: string[] = [];

  public constructor(window: ScreenshotWindow, projects: ExampleProjects, records: string) {
    this.window = window;
    this.projects = projects;
    this.records = records;
    this.page = window.page;
  }

  public get missed(): readonly string[] {
    return this.missing;
  }

  public async runAsync(): Promise<void> {
    await this.page.getByRole("button", { name: "Open repository…", exact: true }).waitFor();
    await this.window.takeAsync("getting-started-open");
    await this.sceneAsync("committing", async () => await this.commitAsync());
    await this.sceneAsync("undo-recent-actions", async () => await this.recentActionsAsync());
    await this.sceneAsync("home-window", async () => {
      await this.startOnCommitAsync();
      await this.window.takeAsync("home-window");
    });
    await this.sceneAsync("branches-panel", async () => {
      await this.startOnCommitAsync();
      const repository = this.page.getByRole("navigation", { name: "Repository" });
      for (const group of ["Remotes", "Tags"])
        await repository.getByRole("button", { name: new RegExp(`${group}$`) }).first().click();
      await repository.getByText("v0.1.0").waitFor();
      await this.window.takeAsync("branches-panel", repository);
    });
    await this.sceneAsync("sync-toolbar", async () => {
      await this.startOnCommitAsync();
      await this.window.takeAsync("sync-toolbar", this.page.getByRole("toolbar", { name: "History actions" }));
    });
    await this.sceneAsync("history-graph", async () => {
      const history = await this.startOnCommitAsync();
      await this.window.takeAsync("history-graph", history);
    });
    await this.sceneAsync("history-details", async () => {
      await this.startOnCommitAsync();
      await this.window.takeAsync("history-details", this.page.getByRole("tabpanel", { name: "Commit" }));
    });
    await this.sceneAsync("window-commands", async () => await this.commandsAsync());
    await this.sceneAsync("shortcuts-settings", async () => {
      await this.startOnCommitAsync();
      await this.page.keyboard.press("Meta+/");
      await this.page.getByRole("heading", { name: "Keyboard shortcuts" }).waitFor();
      await this.window.takeAsync("shortcuts-settings");
    });
    await this.sceneAsync("settings-appearance", async () => {
      await this.startOnCommitAsync();
      await this.page.getByRole("button", { name: "Settings", exact: true }).click();
      await this.page.getByRole("button", { name: /^Settings pages/ }).click();
      await this.page.getByRole("option", { name: "Appearance" }).click();
      await this.page.getByRole("button", { name: "Settings pages, Appearance" }).waitFor();
      await this.page.getByRole("region", { name: "Theme" }).waitFor();
      await this.window.takeAsync("settings-appearance");
    });
    await this.sceneAsync("terminal-dock", async () => await this.terminalAsync());
    await this.sceneAsync("window-parts", async () => {
      const log = await this.openCommandLogAsync();
      await this.window.takeAsync("window-parts");
      await this.window.takeAsync("terminal-command-log", log);
    });
    await this.sceneAsync("discard-confirm", async () => {
      await this.projects.changeReadmeAsync();
      const git = await this.startOnGitAsync();
      await git.getByText("README.md").first().hover();
      await git.getByRole("button", { name: /^Discard changes to/ }).first().click();
      await this.page.getByRole("dialog", { name: "Discard changes?" }).waitFor();
      await this.window.takeAsync("discard-confirm", null, true);
      await this.page.keyboard.press("Escape");
    });
    await this.sceneAsync("open-repository-recent", async () => {
      await this.window.resetAsync();
      for (const folder of [this.projects.seeds, this.projects.compost])
        await this.window.openAsync(folder);
      await this.window.resetAsync();
      await this.page.getByRole("heading", { name: "Recent" }).waitFor();
      await this.window.takeAsync("open-repository-recent");
    });
    await this.sceneAsync("dashboard-rows", async () => {
      await this.window.resetAsync();
      await this.page.getByRole("button", { name: /^Dashboard/ }).first().click();
      const table = this.page.getByRole("table", { name: "Dashboard" });
      for (const folder of [this.projects.garden, this.projects.seeds, this.projects.compost])
        await table.getByRole("row", { name: new RegExp(`^${path.basename(folder)} .*main Never$`) }).waitFor();
      await this.window.hideLeftDockAsync();
      await this.window.takeAsync("dashboard-rows");
    });
    await this.sceneAsync("discard-undo", async () => await this.discardAsync());
    await this.projects.addTrialWorktreeAsync();
    await this.sceneAsync("stashes-list", async () => await this.stashAsync());
    await this.sceneAsync("merges-drop", async () => await this.dropAsync());
    await this.sceneAsync("rebase-editor", async () => await this.rebaseAsync());
    await this.sceneAsync("merges-conflict", async () => await this.conflictAsync());
    await this.sceneAsync("dashboard-workspaces", async () => await this.workspaceAsync());
    await this.sceneAsync("across-repositories", async () => await this.acrossAsync());
    await this.sceneAsync("accounts-signed-out", async () => {
      await this.window.resetAsync();
      await this.page.getByRole("button", { name: "Settings", exact: true }).click();
      await this.page.getByRole("button", { name: /^Settings pages/ }).click();
      await this.page.getByRole("option", { name: /^Accounts/ }).click();
      await this.page.getByRole("button", { name: /^Settings pages, Accounts/ }).waitFor();
      await this.page.getByRole("button", { name: "Sign in" }).nth(1).waitFor();
      await this.window.takeAsync("accounts-signed-out");
    });
    await this.sceneAsync("not-a-repository", async () => {
      await this.window.resetAsync();
      await this.window.openAsync(this.projects.notes);
      await this.page.getByRole("heading", { name: "Not a Git repository" }).nth(1).waitFor();
      await this.page.getByText(/no folder under it holds one/).nth(1).waitFor();
      await this.page.getByRole("button", { name: "Initialize repository" }).nth(1).waitFor();
      await this.window.takeAsync("not-a-repository");
    });
    await this.sceneAsync("clone-repository", async () => {
      await this.window.resetAsync();
      await this.page.getByRole("button", { name: /^Dashboard/ }).first().click();
      await this.page.getByRole("button", { name: "Add repository", exact: true }).click();
      await this.page.getByRole("menuitem", { name: "Clone a repository…" }).click();
      const dialog = this.page.getByRole("dialog", { name: "Clone a repository" });
      await dialog.getByRole("textbox", { name: "Repository URL" }).fill("https://github.com/greenhouse-club/herb-garden.git");
      await this.window.chooseFolderAsync(ExampleProjects.FOLDER);
      await dialog.getByRole("button", { name: "Choose…" }).click();
      await dialog.getByText(ExampleProjects.FOLDER, { exact: true }).waitFor();
      await this.window.takeAsync("clone-repository");
      await this.page.keyboard.press("Escape");
    });
  }

  private async sceneAsync(name: string, step: () => Promise<void>): Promise<void> {
    try {
      await step();
    }
    catch (error) {
      this.missing.push(name);
      await writeFile(path.join(this.records, `${name}-error.txt`),`${String(error)}\n`);
      await this.window.recordAsync(`${name}-missing`);
      await this.page.keyboard.press("Escape");
    }
  }

  private async startAsync(folder: string): Promise<Locator> {
    await this.window.resetAsync();
    const history = await this.window.openAsync(folder);
    await this.page.getByRole("tab", { name: "Repository", exact: true }).click();
    return history;
  }

  private async startOnCommitAsync(): Promise<Locator> {
    const history = await this.startAsync(this.projects.garden);
    await history.getByRole("option", { name: ScreenshotScenes.LAST_COMMIT }).click();
    await this.page.getByRole("tabpanel", { name: "Commit" }).getByText(ScreenshotScenes.PREDICTED).waitFor();
    return history;
  }

  private async startOnGitAsync(): Promise<Locator> {
    await this.startAsync(this.projects.garden);
    await this.page.getByRole("tab", { name: "Git", exact: true }).click();
    const git = this.page.getByRole("tabpanel", { name: "Git" });
    await git.waitFor();
    return git;
  }

  private async commitAsync(): Promise<void> {
    await this.window.chooseFolderAsync(this.projects.garden);
    await this.page.getByRole("button", { name: "Open repository…", exact: true }).click();
    await this.page.getByRole("button", { name: /Changes \d/ }).waitFor();
    await this.page.getByText("src/harvest.ts").or(this.page.getByText("harvest.ts")).first().waitFor();
    await this.window.takeAsync("committing-changes");
    await this.page.getByRole("button", { name: "Stage all" }).click();
    await this.page.getByRole("button", { name: "Unstage all" }).waitFor();
    await this.page.getByRole("textbox", { name: "Commit message" }).fill("Plan kale and the harvest weeks");
    const commit = this.page.getByRole("button", { name: /^Commit \d+ files?$/ });
    await commit.waitFor();
    await this.window.takeAsync("getting-started-commit");
    await commit.click();
    await this.page.getByRole("option", { name: ScreenshotScenes.LAST_COMMIT }).waitFor();
    await this.page.getByRole("button", { name: /^Changes \d/ }).waitFor({ state: "detached" });
  }

  private async recentActionsAsync(): Promise<void> {
    await this.startOnGitAsync();
    const entry = this.page.getByRole("menuitem", { name: /on main/ }).first();
    const open = async (): Promise<void> => {
      if (await entry.isVisible())
        return;
      await this.page.getByRole("button", { name: "Recent actions" }).click();
      await entry.waitFor();
      await this.page.getByRole("menuitem", { name: /on main/ }).nth(1).waitFor();
    };
    await this.window.takeAsync("undo-recent-actions", null, true, open);
    await this.page.keyboard.press("Escape");
    await this.page.getByRole("menu").waitFor({ state: "detached" });
  }

  private async commandsAsync(): Promise<void> {
    await this.startOnCommitAsync();
    const search = this.page.getByRole("listbox", { name: "Search commands and settings" });
    await this.page.getByRole("button", { name: /^Search commands and settings/ }).click();
    await search.waitFor();
    await this.page.keyboard.type("theme");
    await search.getByRole("option", { name: /Theme/ }).first().waitFor();
    await this.window.takeAsync("window-commands", null, true);
    await this.page.keyboard.press("Escape");
    await search.waitFor({ state: "detached" });
  }

  private async terminalAsync(): Promise<void> {
    const prompts = path.join(this.projects.home, ".prompts");
    const before = await ScreenshotScenes.countLinesAsync(prompts);
    await this.startOnCommitAsync();
    await this.page.getByRole("button", { name: "Terminal", exact: true }).click();
    await this.page.getByRole("tab", { name: /^zsh/ }).waitFor();
    await ScreenshotScenes.waitForLinesAsync(prompts, before + 1);
    await this.page.keyboard.type("git log --oneline -4\n");
    await ScreenshotScenes.waitForLinesAsync(prompts, before + 2);
    await this.window.takeAsync("terminal-dock");
  }

  private async openCommandLogAsync(): Promise<Locator> {
    await this.startOnCommitAsync();
    await this.page.getByRole("button", { name: /Command log|^git / }).last().click();
    const log = this.page.getByRole("tabpanel", { name: /^Command log/ });
    await log.getByText(/^git add /).first().waitFor();
    await log.getByText(/^git commit /).first().waitFor();
    return log;
  }

  private async discardAsync(): Promise<void> {
    const git = await this.startOnGitAsync();
    await git.getByText("README.md").first().waitFor();
    await git.getByRole("checkbox", { name: "Amend the last commit" }).check();
    await git.getByRole("button", { name: /^Amend commit/ }).waitFor();
    const message = await git.getByRole("textbox", { name: "Commit message" }).elementHandle();
    await this.page.waitForFunction(t => (t instanceof HTMLTextAreaElement || t instanceof HTMLInputElement) && t.value !== "", message);
    await this.window.takeAsync("committing-amend", git);
    await git.getByRole("checkbox", { name: "Amend the last commit" }).uncheck();
    await git.getByRole("button", { name: /^Amend commit/ }).waitFor({ state: "detached" });
    await git.getByText("README.md").first().hover();
    await git.getByRole("button", { name: /^Discard changes to/ }).first().click();
    await this.page.getByRole("dialog", { name: "Discard changes?" }).getByRole("button", { name: "Discard" }).click();
    await git.getByText(/^Discarded the changes to/).waitFor();
    await git.getByText("No changes").waitFor();
    await this.window.takeAsync("discard-undo", git);
    await git.getByRole("button", { name: "Undo", exact: true }).click();
    await git.getByText(/^Discarded the changes to/).waitFor({ state: "detached" });
    await git.getByText("No changes").waitFor({ state: "hidden" });
    await git.getByText("README.md").first().waitFor();
  }

  private async stashAsync(): Promise<void> {
    const git = await this.startOnGitAsync();
    await git.getByText("README.md").first().waitFor();
    await this.page.getByRole("toolbar", { name: "History actions" }).getByRole("button", { name: /^Stash/ }).click();
    await git.getByText("No changes").waitFor();
    const repository = this.page.getByRole("navigation", { name: "Repository" });
    await repository.getByRole("button", { name: /Stashes$/ }).click();
    await repository.getByRole("button", { name: /Worktrees$/ }).click();
    await repository.getByText(/WIP on main/).waitFor();
    await repository.getByText(/garden-planner-seed-names/).first().waitFor();
    await this.window.takeAsync("stashes-list", repository);
    const pop = this.page.getByRole("menuitem", { name: "Pop", exact: true });
    const openMenuAsync = async (): Promise<void> => {
      if (await pop.isVisible())
        return;
      await repository.getByRole("button", { name: /WIP on main/ }).click({ button: "right" });
      await pop.waitFor();
    };
    await openMenuAsync();
    await this.window.takeAsync("stash-menu", null, true, openMenuAsync);
    await this.page.keyboard.press("Escape");
  }

  private async dropAsync(): Promise<void> {
    const history = await this.startAsync(this.projects.garden);
    await history.getByText("fix/seed-names").first().waitFor();
    await history.getByRole("button", { name: /^Push/, disabled: false }).waitFor();
    const handled = await history.evaluate((panel, names) => {
      const chip = (name: string): Element | undefined => [...panel.querySelectorAll(".chip")].find(t => (t.querySelector(".ellipsis")?.textContent ?? "").trim() === name);
      const from = chip(names.source);
      const to = chip(names.target);
      if (from === undefined || to === undefined)
        return "a chip is missing";
      const dataTransfer = new DataTransfer();
      const box = to.getBoundingClientRect();
      const at = { bubbles: true, cancelable: true, composed: true, dataTransfer, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
      from.dispatchEvent(new DragEvent("dragstart", at));
      const over = new DragEvent("dragover", at);
      to.dispatchEvent(over);
      const drop = new DragEvent("drop", at);
      to.dispatchEvent(drop);
      from.dispatchEvent(new DragEvent("dragend", at));
      return `dragover handled: ${String(over.defaultPrevented)}, drop handled: ${String(drop.defaultPrevented)}`;
    }, { source: "fix/seed-names", target: "main" });
    try {
      await this.page.getByText(/^Conflicts predicted in/).first().waitFor();
    }
    catch (error) {
      throw new Error(`The drop showed no menu (${handled}).`, { cause: error });
    }
    await this.window.takeAsync("merges-drop", null, true);
    await this.page.keyboard.press("Escape");
  }

  private async rebaseAsync(): Promise<void> {
    const commit = await this.selectTrialCommitAsync();
    await commit.getByRole("button", { name: "Rebase onto here" }).click();
    const rebase = this.page.getByRole("main", { name: "Interactive rebase" });
    await rebase.getByRole("heading", { name: /^Rebase .+ of main onto fix\/seed-names/ }).waitFor();
    await this.page.getByText(/src\/seeds\.ts changed on fix\/seed-names/).first().waitFor();
    await this.page.getByText(/^Step 1 will stop on a conflict/).first().waitFor();
    await this.page.getByRole("tab", { name: "Commit", exact: true }).click();
    await this.page.getByRole("button", { name: "Close Commit", exact: true }).click();
    await this.page.getByRole("tab", { name: "Commit", exact: true }).waitFor({ state: "detached" });
    await this.page.getByRole("tab", { name: "Rebase preview" }).click();
    await this.page.getByText(/^Step 1 will stop on a conflict/).first().waitFor();
    await this.window.hideLeftDockAsync();
    await this.window.takeAsync("rebase-editor");
    await rebase.getByRole("button", { name: "Cancel", exact: true }).click();
    await rebase.waitFor({ state: "detached" });
  }

  private async conflictAsync(): Promise<void> {
    const commit = await this.selectTrialCommitAsync();
    await commit.getByRole("button", { name: "Merge", exact: true }).click();
    await this.page.getByRole("button", { name: /^git merge --no-edit / }).waitFor();
    try {
      await this.showConflictAsync();
    }
    finally {
      await this.page.getByRole("button", { name: "Abort merge" }).first().click();
      const confirm = this.page.getByRole("dialog").getByRole("button", { name: /^Abort/ });
      const aborted = this.page.getByRole("button", { name: "git merge --abort" });
      await confirm.or(aborted).first().waitFor();
      if (await confirm.isVisible())
        await confirm.click();
      await aborted.waitFor();
    }
  }

  private async selectTrialCommitAsync(): Promise<Locator> {
    const history = await this.startAsync(this.projects.garden);
    await history.getByRole("option", { name: ScreenshotScenes.TRIAL_COMMIT }).click();
    const commit = this.page.getByRole("tabpanel", { name: "Commit" });
    await commit.getByText(ScreenshotScenes.TRIAL_COMMIT).first().waitFor();
    await commit.getByText(/^Merge would conflict/).waitFor();
    return commit;
  }

  private async showConflictAsync(): Promise<void> {
    await this.page.getByRole("tab", { name: "Git", exact: true }).click();
    const git = this.page.getByRole("tabpanel", { name: "Git" });
    await git.getByRole("button", { name: "Resolve conflicts" }).waitFor();
    await git.getByText("seeds.ts").first().waitFor();
    await this.window.takeAsync("merges-conflict", git);
    await this.sceneAsync("conflicts-screen", async () => {
      const again = await this.startOnGitAsync();
      await again.getByRole("button", { name: "Resolve conflicts" }).click();
      await this.page.getByRole("tab", { name: "Conflicts: garden-planner" }).waitFor();
      const screen = this.page.getByRole("main", { name: "src/seeds.ts" });
      await screen.waitFor();
      await screen.getByText(/^Conflict 1 is open/).waitFor();
      await screen.getByText("\"tomato\"").first().waitFor();
      await this.page.getByText("No conflict markers left in resolved files").waitFor();
      await this.window.takeAsync("conflicts-screen");
    });
  }

  private async workspaceAsync(): Promise<void> {
    await this.window.resetAsync();
    await this.page.getByRole("button", { name: "New workspace", exact: true }).click();
    const workspace = this.page.getByRole("main", { name: "New workspace" });
    await workspace.waitFor();
    for (const folder of [this.projects.garden, this.projects.seeds]) {
      await this.window.chooseFolderAsync(folder);
      await this.addLocalAsync(workspace);
      await workspace.getByRole("row", { name: new RegExp(`^${path.basename(folder)} .*main Never$`) }).waitFor();
    }
    await this.page.getByRole("button", { name: "Hide the right dock" }).click();
    await this.page.getByRole("toolbar", { name: "Right dock views" }).waitFor();
    await this.window.hideLeftDockAsync();
    await this.window.takeAsync("dashboard-workspaces");
  }

  private async addLocalAsync(workspace: Locator): Promise<void> {
    await workspace.getByRole("button", { name: "Add repository", exact: true }).click();
    await this.page.getByRole("menuitem", { name: "Add a local repository…" }).click();
  }

  private async acrossAsync(): Promise<void> {
    await this.window.resetAsync();
    await this.page.getByRole("button", { name: /^New workspace \d/ }).click();
    const workspace = this.page.getByRole("main", { name: "New workspace" });
    await workspace.getByRole("row", { name: /^seed-library / }).waitFor();
    await this.window.chooseFolderAsync(this.projects.compost);
    await this.addLocalAsync(workspace);
    await workspace.getByRole("row", { name: /^compost-log / }).waitFor();
    await this.projects.putBehindAsync(this.projects.seeds, "seasons.md", "- Spring: peas, radish\n- Summer: beans, squash\n- Autumn: garlic\n", "Add garlic for autumn", ExamplePerson.QUINN);
    await this.projects.putBehindAsync(this.projects.compost, "log.md", "- Turned the north bin\n- Added leaves\n- Turned the south bin\n", "Turn the south bin", ExamplePerson.ROBIN);
    await workspace.getByRole("button", { name: /^Fetch all/ }).click();
    await this.page.getByRole("status").filter({ hasText: "Fetched just now" }).first().waitFor({ timeout: ScreenshotScenes.FETCH_TIMEOUT });
    await workspace.getByRole("button", { name: "Across repositories" }).click();
    await this.page.getByRole("tab", { name: "Across repositories" }).click({ button: "right" });
    await this.page.getByRole("menuitem", { name: "Split", exact: true }).click();
    await this.page.getByRole("menuitem", { name: "Split right" }).click();
    await this.page.getByRole("tab", { name: "New workspace" }).click();
    await this.page.getByRole("button", { name: "Hide the right dock" }).click();
    await this.page.getByRole("toolbar", { name: "Right dock views" }).waitFor();
    await this.window.hideLeftDockAsync();
    await this.page.getByText(/behind and can fast-forward/).first().waitFor({ timeout: ScreenshotScenes.FETCH_TIMEOUT });
    for (const name of ["seed-library", "compost-log"])
      await workspace.getByRole("row", { name: new RegExp(`^${name} .* now$`) }).waitFor();
    await this.window.takeAsync("across-repositories");
  }

  private static async countLinesAsync(file: string): Promise<number> {
    try {
      return (await readFile(file, "utf8")).split("\n").length - 1;
    }
    catch {
      return 0;
    }
  }

  private static async waitForLinesAsync(file: string, count: number): Promise<void> {
    const watcher = watch(path.dirname(file));
    try {
      const changed = new Promise<void>(resolve => {
        const check = async (): Promise<void> => {
          if (await ScreenshotScenes.countLinesAsync(file) >= count)
            resolve();
        };
        watcher.on("change", () => void check());
        void check();
      });
      await changed;
    }
    finally {
      watcher.close();
    }
  }
}
