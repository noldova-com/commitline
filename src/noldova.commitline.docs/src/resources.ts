/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { DocsGroup } from "./app/enums/docs-group";

export class Resources {
  public static readonly siteTitle: string = "Commitline";
  public static readonly tabTitle: string = "Noldova Commitline";
  public static readonly docsTitle: string = "Docs";
  public static readonly siteLink: string = "https://commitline.noldova.dev/";
  public static readonly websiteLink: string = "https://commitline.noldova.com/";
  public static readonly visitCountHost: string = "commitline.noldova.dev";
  public static readonly beaconSource: string = "https://static.cloudflareinsights.com/beacon.min.js";
  public static readonly beaconToken: string = "8197d00de7d447748b1533668df7cecc";
  public static readonly beaconAttribute: string = "data-cf-beacon";
  public static readonly scriptTag: "script" = "script";
  public static readonly beaconSelector: string = `script[src="${Resources.beaconSource}"]`;
  public static readonly websiteLabel: string = "Commitline website";
  public static readonly downloadLink: string = "https://commitline.noldova.com/download/";
  public static readonly downloadLabel: string = "Download";
  public static readonly privacyLink: string = "/website-privacy";
  public static readonly privacyLabel: string = "Privacy";
  public static readonly repositoryLink: string = "https://github.com/noldova-com/commitline";
  public static readonly repositoryLabel: string = "GitHub";
  public static readonly repositoryIcon: string = "/brand/github.svg";
  public static readonly xLink: string = "https://x.com/noldova";
  public static readonly xLabel: string = "X";
  public static readonly xIcon: string = "/brand/x.svg";
  public static readonly productWordmarkFile: string = "/brand/commitline-wordmark-on-light.svg";
  public static readonly productWordmarkRatio: number = 1709.207 / 201.396;
  public static readonly productMarkFile: string = "/brand/commitline-glyph-on-light.svg";
  public static readonly productMarkDarkFile: string = "/brand/commitline-glyph-on-dark.svg";
  public static readonly productMarkRatio: number = 192 / 232;
  public static readonly homeLabel: string = "Commitline home";
  public static readonly footerLine: string = "Commit, merge, rebase. Then change your mind.";
  public static readonly finePrint: string = "Product names, logos and trademarks belong to their owners. Commitline isn't affiliated with or endorsed by them. Git is a trademark of Software Freedom Conservancy. GitHub is a trademark of GitHub, Inc. Azure DevOps is a trademark of the Microsoft group of companies.";
  public static readonly documentationLabel: string = "Documentation";
  public static readonly productGroupLabel: string = "Product";
  public static readonly connectGroupLabel: string = "Connect";
  public static readonly versionPrefix: string = "v";
  public static readonly mainId: string = "nol-docs-main";
  public static readonly menuLabel: string = "Pages";
  public static readonly menuGroupLevel: number = 2;
  public static readonly menuGlyph: string = "toc";
  public static readonly onThisPageLabel: string = "On this page";
  public static readonly currentLocation: string = "location";
  public static readonly homeLink: string = "/";
  public static readonly homeTitle: string = "Commitline";
  public static readonly homePath: string = "";
  public static readonly homeFile: string = "home";
  public static readonly gettingStartedTitle: string = "Getting started";
  public static readonly installTitle: string = "Install";
  public static readonly windowTitle: string = "The window";
  public static readonly openRepositoryTitle: string = "Open a repository";
  public static readonly dashboardTitle: string = "Dashboard and workspaces";
  public static readonly acrossRepositoriesTitle: string = "Across repositories";
  public static readonly committingTitle: string = "Changes and commits";
  public static readonly discardTitle: string = "Discard and checkpoints";
  public static readonly historyTitle: string = "History";
  public static readonly syncTitle: string = "Fetch, pull and push";
  public static readonly branchesTitle: string = "Branches and tags";
  public static readonly stashesTitle: string = "Stashes, worktrees and submodules";
  public static readonly undoTitle: string = "Undo";
  public static readonly mergesTitle: string = "Merge, cherry-pick and revert";
  public static readonly conflictsTitle: string = "Resolve conflicts";
  public static readonly rebaseTitle: string = "Interactive rebase";
  public static readonly accountsTitle: string = "Accounts and hosts";
  public static readonly gitHubTitle: string = "GitHub";
  public static readonly azureDevOpsTitle: string = "Azure DevOps";
  public static readonly workItemsTitle: string = "Work items";
  public static readonly terminalTitle: string = "Terminal and command log";
  public static readonly settingsTitle: string = "Settings";
  public static readonly shortcutsTitle: string = "Keyboard shortcuts";
  public static readonly commandLineTitle: string = "Command line";
  public static readonly privacyTitle: string = "Privacy and network";
  public static readonly troubleshootingTitle: string = "Troubleshooting";
  public static readonly faqTitle: string = "FAQ";
  public static readonly licencesTitle: string = "Licences";
  public static readonly changelogTitle: string = "Changelog";
  public static readonly websitePrivacyTitle: string = "Website privacy";
  public static readonly searchGlyph: string = "search";
  public static readonly searchLabel: string = "Search the docs";
  public static readonly searchResultsLabel: string = "Search results";
  public static readonly searchEmpty: string = "No page matches.";
  public static readonly groupLabels: Readonly<Record<DocsGroup, string>> = {
    [DocsGroup.Start]: "Start",
    [DocsGroup.Repositories]: "Your repositories",
    [DocsGroup.EverydayGit]: "Everyday Git",
    [DocsGroup.MergingAndRebasing]: "Merging and rebasing",
    [DocsGroup.Hosts]: "GitHub and Azure DevOps",
    [DocsGroup.Reference]: "Reference"
  };
  public static readonly missingPage: string = "No Markdown file under src/pages is named";

  public static formatPageTitle(title: string): string {
    return `${Resources.tabTitle} — ${title === Resources.siteTitle ? Resources.docsTitle : title}`;
  }

  public static formatPageAddress(url: string): string {
    const path = url.replace(/[?#].*$/u, String.empty).replace(/^\/+|\/+$/gu, String.empty);
    return path === String.empty ? Resources.siteLink : `${Resources.siteLink}${path}/`;
  }

  public static formatVersion(version: string): string | null {
    return version === String.empty ? null : `${Resources.versionPrefix}${version}`;
  }

  public static formatMissingPage(file: string): string {
    return `${Resources.missingPage} ${file}.md.`;
  }
}
