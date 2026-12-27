/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { SiteDocsGroup } from "@noldova/ui.components.angular/site/docs";

import { Resources } from "../../resources";
import { DocsGroup } from "../enums/docs-group";
import { DocsEntry } from "./docs-entry";
import type { DocsPage } from "./docs-page";

export class DocsCatalog {
  public static readonly home: DocsEntry = new DocsEntry(Resources.homeTitle, Resources.homePath, DocsGroup.Start, Resources.homeFile);
  public static readonly changelog: DocsEntry = new DocsEntry(Resources.changelogTitle, "changelog", DocsGroup.Reference);
  public static readonly entries: readonly DocsEntry[] = [
    DocsCatalog.home,
    new DocsEntry(Resources.gettingStartedTitle, "getting-started", DocsGroup.Start),
    new DocsEntry(Resources.installTitle, "install", DocsGroup.Start),
    new DocsEntry(Resources.windowTitle, "window", DocsGroup.Start),
    new DocsEntry(Resources.openRepositoryTitle, "open-repository", DocsGroup.Repositories),
    new DocsEntry(Resources.dashboardTitle, "dashboard", DocsGroup.Repositories),
    new DocsEntry(Resources.acrossRepositoriesTitle, "across-repositories", DocsGroup.Repositories),
    new DocsEntry(Resources.committingTitle, "committing", DocsGroup.EverydayGit),
    new DocsEntry(Resources.discardTitle, "discard", DocsGroup.EverydayGit),
    new DocsEntry(Resources.historyTitle, "history", DocsGroup.EverydayGit),
    new DocsEntry(Resources.syncTitle, "sync", DocsGroup.EverydayGit),
    new DocsEntry(Resources.branchesTitle, "branches", DocsGroup.EverydayGit),
    new DocsEntry(Resources.stashesTitle, "stashes", DocsGroup.EverydayGit),
    new DocsEntry(Resources.undoTitle, "undo", DocsGroup.EverydayGit),
    new DocsEntry(Resources.mergesTitle, "merges", DocsGroup.MergingAndRebasing),
    new DocsEntry(Resources.conflictsTitle, "conflicts", DocsGroup.MergingAndRebasing),
    new DocsEntry(Resources.rebaseTitle, "rebase", DocsGroup.MergingAndRebasing),
    new DocsEntry(Resources.accountsTitle, "accounts", DocsGroup.Hosts),
    new DocsEntry(Resources.gitHubTitle, "github", DocsGroup.Hosts),
    new DocsEntry(Resources.azureDevOpsTitle, "azure-devops", DocsGroup.Hosts),
    new DocsEntry(Resources.workItemsTitle, "work-items", DocsGroup.Hosts),
    new DocsEntry(Resources.terminalTitle, "terminal", DocsGroup.Reference),
    new DocsEntry(Resources.settingsTitle, "settings", DocsGroup.Reference),
    new DocsEntry(Resources.shortcutsTitle, "shortcuts", DocsGroup.Reference),
    new DocsEntry(Resources.commandLineTitle, "command-line", DocsGroup.Reference),
    new DocsEntry(Resources.privacyTitle, "privacy", DocsGroup.Reference),
    new DocsEntry(Resources.troubleshootingTitle, "troubleshooting", DocsGroup.Reference),
    new DocsEntry(Resources.faqTitle, "faq", DocsGroup.Reference),
    new DocsEntry(Resources.licencesTitle, "licences", DocsGroup.Reference),
    DocsCatalog.changelog,
    new DocsEntry(Resources.websitePrivacyTitle, "website-privacy", DocsGroup.Reference)
  ];
  public static readonly pages: readonly DocsPage[] = DocsCatalog.entries.filter(t => t.isWritten).map(t => t.page());
  public static readonly menuGroups: readonly SiteDocsGroup[] = Object.values(DocsGroup)
    .map(t => new SiteDocsGroup(Resources.groupLabels[t], DocsCatalog.pages.filter(u => u.group === t)))
    .filter(t => t.pages.length > 0);
}
