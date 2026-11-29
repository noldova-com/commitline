/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { Component, inject, type Signal } from "@angular/core";
import { type IWindowPartContext, WindowPartTokens } from "@noldova/desktop.window";
import { GitRecentRepositories } from "@noldova/git.window";
import { ButtonComponent } from "@noldova/ui.components.angular";

import { CommitlineWindowPart } from "../../commitline-window-part";

@Component({
  selector: "nol-commitline-welcome",
  imports: [ButtonComponent],
  templateUrl: "./welcome.component.html",
  styleUrl: "./welcome.component.css"
})
export class WelcomeComponent {
  private readonly context: IWindowPartContext = inject(WindowPartTokens.context);

  protected readonly recent: Signal<readonly string[]> = GitRecentRepositories.recent;

  protected open(): void {
    void this.context.runCommandAsync(CommitlineWindowPart.OPEN_COMMAND);
  }

  protected openAll(): void {
    void CommitlineWindowPart.openRecentRepositoriesAsync(this.context);
  }

  protected reopen(folder: string): void {
    void CommitlineWindowPart.openHistoryAsync(this.context, folder);
  }

  protected nameOf(folder: string): string {
    return GitRecentRepositories.nameOf(folder);
  }
}
