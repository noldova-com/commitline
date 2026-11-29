# GitHub

Signed in to GitHub, Commitline shows your branch's pull request and its checks, the repository's open pull requests, and the reviews that wait for you.
To sign in, see [Accounts and hosts](accounts.md#sign-in-to-github).

Commitline has no pull request page for GitHub yet: a GitHub pull request opens on github.com, in your browser.

## Your branch's pull request

In the Git view, the GitHub row shows your branch's pull request:
- its state: open, draft, merged or closed, in GitHub's colours;
- its number and title, with **Open on GitHub**;
- its checks, worst first: failed, running, queued, passed, skipped.
  Each check opens its run.

With no pull request, it says **No pull request for this branch**.
Signed out, the row offers **Sign in** right there.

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
Each opens in your browser.

For now, GitHub pull requests don't fill the **Waiting for review** view, and don't show as **Review #533**; that's Azure DevOps only.

## Links and chips

In commit messages, Commitline recognises GitHub issues and pull requests:
- links to `github.com/…/issues/12` and `github.com/…/pull/34`;
- `owner/repo#12`;
- `#12`, in a repository on github.com.

Signed in, each becomes a chip with its kind and state: open, draft, merged, closed, done or not planned.
Point at a chip to see its card: the title, who opened it and when, and for a pull request its lines and files changed.
Signed out, the links stay plain.

## Pictures

Commit authors show their GitHub picture where GitHub links the commit to an account.
Otherwise Commitline shows a Gravatar picture, or initials; see [Settings](settings.md#git).

## Limits

- Only `github.com`; GitHub Enterprise isn't supported yet.
- Commitline doesn't merge, review or comment on GitHub pull requests; do that on github.com.
- When GitHub's rate limit is used up, Commitline says until when.
