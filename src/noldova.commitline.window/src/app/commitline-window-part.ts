/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { computed, type Signal } from "@angular/core";
import { CommandContribution, ContentPadding, type IWindowPart, type IWindowPartContext, PlaceholderContribution } from "@noldova/desktop.window";
import { GitFolder, GitRecentRepositories, GitViewOptions } from "@noldova/git.window";

export class CommitlineWindowPart implements IWindowPart {
  public static readonly OPEN_COMMAND: string = "commitline.openRepository";
  private static readonly HISTORY_COMMAND: string = "git.openHistory";
  private static readonly WORKSPACE_COMMAND: string = "git.openWorkspace";

  private static readonly lastOpened: Signal<string | null> = computed(() => GitRecentRepositories.recent()[0] ?? null);

  private context: IWindowPartContext | null = null;
  private release: () => void = () => undefined;

  public readonly moduleId: string = "commitline";
  public readonly padding: ContentPadding = ContentPadding.None;

  public static async openHistoryAsync(context: IWindowPartContext, folder: string): Promise<void> {
    await context.runCommandAsync(CommitlineWindowPart.HISTORY_COMMAND, { folder });
  }

  public static async openRecentRepositoriesAsync(context: IWindowPartContext): Promise<void> {
    await context.runCommandAsync(CommitlineWindowPart.WORKSPACE_COMMAND, { id: null });
  }

  public async activateAsync(context: IWindowPartContext): Promise<void> {
    this.context = context;
    this.release = GitFolder.provide(context, CommitlineWindowPart.lastOpened);
    GitViewOptions.showsBranch.set(false);
    context.registerPlaceholder(new PlaceholderContribution("commitline.welcome",
      () => import("./components/welcome/welcome.component").then(t => t.WelcomeComponent), ContentPadding.None));
    context.registerCommand(new CommandContribution(CommitlineWindowPart.OPEN_COMMAND, "Open repository…", "folder_open", "Mod+O", async () => {
      const folder: string | null = await context.chooseFolderAsync();
      if (folder !== null)
        await CommitlineWindowPart.openHistoryAsync(context, folder);
      return null;
    }));
  }

  public async reconnectAsync(): Promise<boolean> {
    return this.context !== null;
  }

  public async deactivateAsync(): Promise<void> {
    this.release();
    this.release = () => undefined;
    this.context = null;
  }
}
