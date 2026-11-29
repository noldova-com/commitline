/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { JsonValue } from "@noldova/context.json";
import { type CommandContribution, ContentPadding, type PlaceholderContribution } from "@noldova/desktop.window";
import { FakeWindowPartContext } from "@noldova/desktop.window/testing";
import { GitFolder, GitRecentRepositories, GitViewOptions } from "@noldova/git.window";

import { CommitlineWindowPart } from "../../src/app/commitline-window-part";
import { WelcomeComponent } from "../../src/app/components/welcome/welcome.component";

describe("CommitlineWindowPart", () => {
  const folders: ReadonlySet<string> = new Set(["/work/first", "/work/second"]);
  let context: FakeWindowPartContext;
  let commands: CommandContribution[];
  let placeholders: PlaceholderContribution[];
  let ran: [string, JsonValue | undefined][];

  const activate = async (chosen: string | null): Promise<CommitlineWindowPart> => {
    context.answer("chooseFolderAsync", async () => await Promise.resolve(chosen));
    const part: CommitlineWindowPart = new CommitlineWindowPart();
    await part.activateAsync(context);
    return part;
  };
  const command = (): CommandContribution => {
    expect(commands.map(t => t.name)).toEqual([CommitlineWindowPart.OPEN_COMMAND]);
    return commands[0] ?? expect.unreachable();
  };

  beforeEach(() => {
    context = new FakeWindowPartContext();
    commands = [];
    placeholders = [];
    ran = [];
    context.answer("registerCommand", t => {
      commands.push(t);
    });
    context.answer("registerPlaceholder", t => {
      placeholders.push(t);
    });
    context.answer("runCommandAsync", async (name, commandArguments) => {
      ran.push([name, commandArguments]);
      return await Promise.resolve(null);
    });
    GitViewOptions.showsBranch.set(true);
  });

  afterEach(() => {
    GitRecentRepositories.forget(folders);
  });

  it("is Commitline's module, filling the window to its edges", () => {
    const part: CommitlineWindowPart = new CommitlineWindowPart();

    expect([part.moduleId, part.padding]).toEqual(["commitline", ContentPadding.None]);
  });

  it("gives the Git views the last repository opened, hides their branch, and takes the folder back when it deactivates", async () => {
    GitRecentRepositories.remember("/work/second");
    GitRecentRepositories.remember("/work/first");

    const part: CommitlineWindowPart = await activate(null);
    const active: [string | null, boolean] = [GitFolder.folder(), GitViewOptions.showsBranch()];
    await part.deactivateAsync();

    expect([active, GitFolder.folder()]).toEqual([["/work/first", false], null]);
  });

  it("gives the Git views no folder before any repository was opened", async () => {
    const part: CommitlineWindowPart = await activate(null);
    const folder: string | null = GitFolder.folder();
    await part.deactivateAsync();

    expect(folder).toBeNull();
  });

  it("shows its welcome where no document is open, to the window's edges", async () => {
    const part: CommitlineWindowPart = await activate(null);
    await part.deactivateAsync();

    expect(placeholders.map(t => [t.name, t.padding])).toEqual([["commitline.welcome", ContentPadding.None]]);
    expect(await placeholders[0]?.loadComponent()).toBe(WelcomeComponent);
  });

  it("adds Open repository… on Mod+O, which opens the chosen folder's history", async () => {
    const part: CommitlineWindowPart = await activate("/work/chosen");
    const open: CommandContribution = command();
    const answer: JsonValue = await open.runAsync(null);
    await part.deactivateAsync();

    expect([open.title, open.icon, open.defaultKey?.text, answer, ran]).toEqual(["Open repository…", "folder_open", "Mod+O", null,
      [["git.openHistory", { folder: "/work/chosen" }]]]);
  });

  it("opens nothing when no folder is chosen", async () => {
    const part: CommitlineWindowPart = await activate(null);
    const answer: JsonValue = await command().runAsync(null);
    await part.deactivateAsync();

    expect([answer, ran]).toEqual([null, []]);
  });

  it("reconnects only while it is active", async () => {
    const part: CommitlineWindowPart = new CommitlineWindowPart();
    const answers: boolean[] = [await part.reconnectAsync()];
    await part.activateAsync(context);
    answers.push(await part.reconnectAsync());
    await part.deactivateAsync();
    answers.push(await part.reconnectAsync());

    expect(answers).toEqual([false, true, false]);
  });

  it("deactivates without failing before it activates and after it already deactivated, leaving another part's folder in place", async () => {
    const part: CommitlineWindowPart = new CommitlineWindowPart();
    await part.deactivateAsync();
    await part.activateAsync(context);
    await part.deactivateAsync();
    GitRecentRepositories.remember("/work/first");
    const other: CommitlineWindowPart = await activate(null);
    await part.deactivateAsync();
    const folder: string | null = GitFolder.folder();
    await other.deactivateAsync();

    expect(folder).toBe("/work/first");
  });

  it("opens a folder's history and the dashboard of recent repositories through the Git module's commands", async () => {
    await CommitlineWindowPart.openHistoryAsync(context, "/work/first");
    await CommitlineWindowPart.openRecentRepositoriesAsync(context);

    expect(ran).toEqual([["git.openHistory", { folder: "/work/first" }], ["git.openWorkspace", { id: null }]]);
  });
});
