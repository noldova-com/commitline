# Open a repository

Commitline works on the repositories you open or add, and nothing else.
It looks for repositories only in the folders under one you pick, and only when that folder isn't a repository itself.
This page shows the ways in, and what Commitline says when a folder isn't ready.

## Open one

- **From the welcome page:** choose **Open repository…**, or press Ctrl+O (⌘O on a Mac), and pick the folder.
- **From the Dashboard or a workspace:** choose **Add repository › Add a local repository…** in its toolbar and pick the folder; then choose the repository's name to open it.
  A folder that holds several repositories adds them all at once; see [A folder of repositories](#a-folder-of-repositories).
  See [Dashboard and workspaces](dashboard.md).
- **From Recent:** the welcome page lists the repositories you opened last; choose one to open it again.

A repository opens as its **History**, in a tab named after its folder.
The Git view, the Repository view and the status bar then follow it; see [The window](window.md#the-parts).

When Commitline starts again, the tabs you had open come back.

## A folder of repositories

When the folder you pick isn't inside a repository, Commitline looks for repositories in the folders under it, four levels down.
It skips folders such as `node_modules`, `dist` and `target`.
It then lists what it found, such as **Three repositories in projects**, all ticked.
Untick the ones you don't want, or use **All**, and choose **Open**.

- From **Open repository…**, each ticked repository opens in a tab of its own, and joins your recent repositories.
  **Open the repositories found…**, under the message, shows the list again.
- From **Add a local repository…**, they go onto the page you added from: the Dashboard or the workspace.

The list stops at 1,000 repositories, and the search at 10,000 folders; Commitline says so, and you can pick a folder further down.
When it finds none, it says so: **No repository in projects or the folders under it.**

## Recent repositories

Commitline remembers every repository you open, on this computer.
The 20 you opened last are the list under **Recent** on the welcome page, and all of them are the rows of the [Dashboard](dashboard.md).
A folder that isn't a repository doesn't join the list.
**Remove** on the Dashboard takes a repository off the list; its folder stays as it is.
A listed folder that is no longer a repository shows **Not a Git repository** on its row, with **Remove** beside it.

![The welcome page with Open repository… and Recent: the Dashboard, then three repositories, each with its folder](/screenshots/open-repository-recent.png)

## Clone or start a repository

To clone a repository:

1. On the Dashboard or a workspace, choose **Add repository › Clone a repository…**, or run **Git: Clone repository…** from Search.
2. Pick where the repository comes from:
   - **URL:** enter its address, such as `https://github.com/team/repository.git` or an ssh address.
   - **An account you're signed in to on GitHub or Azure DevOps:** pick one of its repositories from the list.
     Type in the filter to narrow the list, and use the arrow keys to move through it.
3. Under **In**, choose the folder to clone into.
   **Name** is the new folder's name, filled from the address; change it if you like.
4. Choose **Clone**.
   Commitline shows Git's progress, and **Cancel** stops the clone.

When the clone finishes, the repository goes onto the page you added it from, the Dashboard or a workspace, and opens.
From Search, **Git: Clone repository…** puts it on the Dashboard.
If the clone fails, the dialog stays open and a notification says why; see [Troubleshooting](troubleshooting.md#cloning).

![The Clone a repository dialog with a GitHub address under URL and the Projects folder under In](/screenshots/clone-repository.png)

To start a repository in a folder:

- On the Dashboard or a workspace, choose **Add repository › Initialize a repository…**, or run **Git: Initialize repository…** from Search, and pick the folder.
- Or, when a folder shows **Not a Git repository**, choose **Initialize repository** under the message.

Commitline runs `git init` in the folder, puts it on that page, and opens it.
**Git: Initialize repository…** from Search puts it on the Dashboard.
**Initialize repository** under the message starts it in the folder you have open, which then joins your recent repositories.

## When a folder isn't ready

| Commitline says | What it means | What to do |
|---|---|---|
| **Not a Git repository**, looking for repositories under it | The folder isn't inside a Git repository, and Commitline is looking in the folders under it. | Wait for it to finish. |
| **Not a Git repository**, with the repositories under it to choose from | The folder isn't inside a Git repository, but folders under it are. | Choose the ones to open, each in a tab of its own. |
| **Not a Git repository**, and no folder under it holds one | The folder isn't inside a Git repository, and neither is any folder under it. | Choose **Initialize repository** to start one there, or open a folder inside a repository. |
| **Not a Git repository**, and none of the first 10,000 folders under it holds one | Commitline stopped looking after 10,000 folders. | Open a folder further down, or one inside a repository. |
| **Not a Git repository**, and Git can't read the folders under it | Git doesn't have permission to look in the folders under it. | Open a folder inside a repository. |
| **Git isn't installed** | Commitline can't find Git. | Install Git 2.39 or later: **Get Git** opens its download page. Then choose **Check again**. |
| **Git 2.34.1 is too old** | Your Git is older than 2.39. | Update Git, then choose **Check again**. |
| **Can't read this folder** | Your account doesn't have permission to open it. | Open it as a user who can, or change its permissions. |
| **Git couldn't read this folder** | Git failed, and Commitline shows Git's own message. | Check the message; see [Troubleshooting](troubleshooting.md). |

![A folder that isn't a repository: the Git view and History both say Not a Git repository, that no folder under plant-notes holds one, and offer Initialize repository](/screenshots/not-a-repository.png)

If Commitline can't watch a folder for changes, the Git view says **Changes made outside the Git view aren't followed** with the reason, and offers **Check again**.

A few features need a Git newer than 2.39, and quietly do less without it:
- Git 2.40 to predict whether a cherry-pick or revert conflicts;
- Git 2.41 for how far each remote branch is ahead or behind;
- Git 2.45 to check each step of an interactive rebase; older Git says **Not checked on this git**.
