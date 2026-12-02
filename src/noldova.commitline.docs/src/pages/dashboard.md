# Dashboard and workspaces

The Dashboard shows the repositories you opened lately side by side: each one's branch, how far it is from its remote, its changes, and its pull request.
A workspace is the same page for a set of repositories you choose, such as the ones of one product.

## Open the Dashboard

- In the **Workspaces** view, on the left, choose **Dashboard**.
  Its number is how many repositories it lists.
- Or, on the welcome page, choose **Dashboard** under **Recent**.

The Dashboard lists every repository you opened or added and haven't removed, by name.
A workspace lists the ones you added to it, in the order you set.
When two repositories share a name, each shows its parent folder after it, dimmed.

![The Dashboard with three repositories, each on main and never fetched, and Across repositories in its toolbar](/screenshots/dashboard-rows.png)

## What each row shows

| Column | Shows |
|---|---|
| **Repository** | The folder's name. Choose it to open the repository's History. |
| **Branch** | The branch you're on. |
| **Sync** | **Up to date**, or `↑2 ↓1` for 2 commits to push and 1 to pull; **No upstream** when the branch has no remote branch; **Upstream gone** when its remote branch was deleted. |
| **Changes** | **Clean**, how many files have changed, or how many conflicts there are. |
| **Pull request** | The branch's own pull request, such as **#214 open**, **draft**, **merged** or **closed**, or in Azure DevOps' own words, such as **!214 active** or **completed**; **Review #533** while nobody has approved it or turned it down yet; **· on #214** when it's built on another open pull request. Choose it to open the pull request. |
| **Checks** | The worst of the branch's checks: **Failing**, **Running**, **Passing** or **None**. |
| **Open** | How many pull requests are open in the repository, and how many of them fail their checks. |
| **Fetched** | When the repository was last fetched, or **Never**. |

The **Pull request**, **Checks** and **Open** columns need the repository's remote on GitHub or Azure DevOps, and you signed in there; otherwise they say **Sign in** or **None**.
See [Accounts and hosts](accounts.md).

Commitline reads every repository when the page opens, and again each time you come back to its window.
As the page gets narrower, **Open** is the first column to go.
A folder on the list that is no longer a repository shows **Not a Git repository** across its row, with **Remove** to take it off the page.

## Work on several at once

Tick the box at the start of the rows you want; the toolbar then says how many you've chosen.

| Choose | What it does |
|---|---|
| **Fetch all** | Fetches every repository on the page, four at a time, in the background. It never changes your files. |
| **Pull 3** | Pulls the chosen repositories that are only behind, so each one fast-forwards. A repository with its own commits to push is left out. |
| **New branch in 3** | Asks for one name, then makes that branch in each chosen repository, at its current commit, and switches to it. A repository that already has the branch is skipped. |
| **Remove 3** | Takes the chosen repositories off this page. Their folders stay as they are. |

Under the toolbar, Commitline then says what it did in each repository, what it skipped and why, and what failed.
Each write checks the repository again just before it runs, and skips one that changed since you chose it.

To push the same branch in several repositories, choose **Across repositories** in the toolbar, and use **Push all** there; see [Across repositories](across-repositories.md).

## Find a repository

Type in **Filter repositories**, at the end of the toolbar, to show only the repositories whose folder matches.

Under **Views**, in the Workspaces view, choose one to show only those repositories:
- **Behind their upstream**;
- **With uncommitted changes**, which counts conflicts too;
- **Waiting for review**: repositories whose branch has an open pull request nobody has approved or turned down yet.
  Only Azure DevOps fills it.

Each view shows how many repositories it holds, when it holds any.
Choose **Dashboard**, or the workspace, again to show them all.

## Workspaces

1. In the **Workspaces** view, choose **New workspace** (+).
   It opens as **New workspace**.
2. Choose **Rename workspace**, the pencil at the end of the toolbar, type its name and press Enter (Escape keeps the old one).
3. Choose **Add repository › Add a local repository…** and pick a repository's folder.
   Do it again for each one, or pick a folder that holds several and choose the ones to add; see [A folder of repositories](open-repository.md#a-folder-of-repositories).
   **Add repository**, on the toolbar, adds a local repository, clones one or starts one: **Add a local repository…**, **Clone a repository…** or **Initialize a repository…**; see [Open a repository](open-repository.md#clone-or-start-a-repository).

![A new workspace with two repositories, each on main and never fetched, with Fetch all, Add repository and Across repositories on its toolbar](/screenshots/dashboard-workspaces.png)

In a workspace, tick repositories and choose **Move up** or **Move down** to put them in your order.
Both show only while the workspace is in your order.
**Remove workspace**, beside the pencil, removes the workspace at once, without asking; the repositories in it stay as they are.

Your workspaces, recent repositories and each page's sort are kept in Commitline on this computer.

## Sort the list

Choose a column's header to sort the Dashboard or a workspace by it; choose it again to reverse the order.
The sorted header shows an arrow.
A repository with nothing in that column, such as **None** under **Pull request**, goes last either way.
The Dashboard starts sorted by name.
A workspace stays in your order until you choose a header; a third choice of the same header puts it back in your order.

## Hosts

Under **Hosts**, the Workspaces view lists where the page's repositories live:
- **GitHub** and **Azure DevOps**, saying **signed in**, **Sign in**, or how many remotes are there.
  Choose one to open it in **Settings › Accounts and hosts**.
- Remotes on other servers, as **Plain Git over SSH**, **Plain Git over HTTPS** or **Plain Git in a folder**.
  They work with fetch, pull and push as usual.
