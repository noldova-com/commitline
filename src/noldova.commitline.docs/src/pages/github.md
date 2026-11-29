# GitHub

Signed in to GitHub, Commitline shows your branch's pull request and its checks, the repository's open pull requests, and the reviews that wait for you.
It does the same for a repository on a GitHub Enterprise server you connected an account to.
To sign in, see [Accounts and hosts](accounts.md#sign-in-to-github); for GitHub Enterprise, see [Connect to GitHub Enterprise](accounts.md#connect-to-github-enterprise).

Commitline has no pull request page for GitHub yet: a GitHub pull request opens on github.com, in your browser.

## Your branch's pull request

In the Git view, the GitHub row shows your branch's pull request:
- its state: open, draft, merged or closed, in GitHub's colours;
- its number and title, with **Open on GitHub**;
- its checks, worst first: failed, running, queued, passed, skipped.
  Each check opens its run.

With no pull request, it says **No pull request for this branch**.
Signed out, the row offers **Sign in to GitHub** right there.
With two or more GitHub accounts signed in, the row also shows which account reads the repository, with **Switch account**; see [Several accounts](accounts.md#several-accounts).

## A commit's pull request

In a GitHub repository, a commit's details show the pull request that brought the commit in.
The card shows its number, title and state, its approvals, and how many of its checks passed, failed or are running.
Choose it to open the pull request in your browser.

## The repository's pull requests

**Pull requests**, in the Repository view, lists up to 20 open pull requests, the most recently updated first.
Each one notes its failing checks, its reviews, or that it's a draft.

- Choose one to open it in your browser.
- Right-click it for **Switch to branch**, **Open in browser** and **Copy link**.

**Switch to branch** checks out the pull request's branch, making it from the remote's branch when you don't have it yet.

## Open a pull request

In History, drag your branch's chip onto the branch it should merge into, then choose **Open a pull request into** that branch.
GitHub's new pull request page opens in your browser.
Push your branch first.

## Across your repositories

On the [Dashboard](dashboard.md), the **Pull request**, **Checks** and **Open** columns show each repository's pull requests.
**Needs you**, in [Across repositories](across-repositories.md), lists up to 100 pull requests that ask for your review, or your team's.
With more than one GitHub account signed in, each request names the account it was listed for.
Each opens in your browser.

GitHub pull requests don't fill the **Waiting for review** view, and don't show as **Review #533**; that's Azure DevOps only.

## Links and chips

In commit messages, Commitline recognises GitHub issues and pull requests:
- links to `github.com/…/issues/12` and `github.com/…/pull/34`;
- `owner/repo#12`;
- `#12`, in a repository on github.com.
- links to issues and pull requests on a GitHub Enterprise server you're connected to, and `#12` in a repository there.

Signed in, each becomes a chip with its kind and state: open, draft, merged, closed, done or not planned.
Point at a chip to see its card: the title, who opened it and when, and for a pull request its lines and files changed.
Signed out, the links stay plain.

## Pictures

Commit authors show their GitHub picture where GitHub links the commit to an account.
Otherwise Commitline shows a Gravatar picture, or initials; see [Settings](settings.md#git).

## Limits

- GitHub Enterprise connects with a personal access token only.
- Commitline doesn't merge, review or comment on GitHub pull requests; do that on github.com.
- When an account's rate limit on GitHub is used up, Commitline says until when.
