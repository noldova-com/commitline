# Across repositories

When a change spans several repositories, the **Across repositories** page gathers what needs you in all of them.
Open it with **Across repositories** in the toolbar of the [Dashboard or a workspace](dashboard.md), or with **View › Across repositories**.
It opens as a tab of its own, and shows the repositories of the Dashboard or workspace you looked at last.
With no Dashboard or workspace open, it says **Open a workspace to see its repositories together here.**
To see both at once, right-click its tab, choose **Split › Split right**, then choose the Dashboard's or workspace's tab again.

![A workspace of three repositories, split beside Across repositories, whose Needs you says two repositories are behind and can fast-forward, with Pull 2](/screenshots/across-repositories.png)

## One change in several repositories

When two or more repositories are on the same branch, and at least one of them has a pull request for it, a card shows it, such as **One change in three repositories**: **feature/login is open in api, web and docs.**

- **Open all three** opens each repository's History.
- **Push all** pushes that branch in each of them.

**Push all** asks first, in **Push feature/login?**, listing where each push goes.
Each one pushes the branch to its remote branch as **Push** does, never forced, and runs the repository's hooks.
A repository whose branch has no remote branch yet is skipped, and a failure stops only its own repository.

## Needs you

**Needs you** lists, in this order:

| Row | What it means | Choose |
|---|---|---|
| **Review #533 · api** | A pull request asks for your review. | **Review** opens it. |
| **web: two conflicts** | The repository has conflicts to resolve. | **Open** opens it. See [Resolve conflicts](conflicts.md). |
| **api feature/login: one check failing** | The branch's checks fail. | **Open** opens its pull request, or the repository when there's none. |
| **api: #214, then #215: merge in order, #214 first** | Pull requests built on each other, bottom first. | **Open** opens the one to merge first. |
| **Three repositories are behind and can fast-forward** | They have new commits on their remote, and none of their own to push. | **Pull 3** pulls them all. |

When nothing does, it says **Nothing across these repositories needs you.**

Review requests come from GitHub and Azure DevOps, once you're signed in; see [Accounts and hosts](accounts.md).
- **GitHub** lists up to 100 requests, to you or to a team you're in.
  A row opens the pull request in your browser.
- **Azure DevOps** lists up to 100 requests to you, opening each one in Commitline.
  A request to a group you're in doesn't show.
- When a host has more than it listed, the view says **More pull requests ask for your review than the host listed.**
- With more than one account signed in to a host, each row also names the account it was listed for, such as **Review #533 · api · ada**.

Pull requests built on each other show only within one repository; nothing orders them across repositories.

## After a push or a pull

Under **Needs you**, Commitline then says which repositories it pushed or pulled, which it skipped and why, and which failed.
Pushes and pulls run four at a time, and each checks its repository again just before it runs: one that changed since you confirmed is skipped.

**Fetch all**, on the Dashboard's toolbar, fetches four repositories at a time, in the background, and never changes your files.
