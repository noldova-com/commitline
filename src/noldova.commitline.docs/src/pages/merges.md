# Merge, cherry-pick and revert

Commitline merges, cherry-picks and reverts with your own Git, and can warn you about conflicts before you start.

## Merge a commit into your branch

1. In History, choose a commit that a branch points at.
2. In the Commit view, choose **Merge**.

Git merges that commit into the branch you're on, and names it by its id, such as **Merging debd2c6 into main** and the message `Merge commit 'debd2c6…'`.
To merge a branch by its name, drag its chip onto yours; see [Drag a branch onto another](#drag-a-branch-onto-another).
When a prediction is available, Commitline shows it under the button: **Merge applies cleanly.**, or that it would conflict, naming the files.

## Drag a branch onto another

In History, drag a branch's chip onto another branch's chip.
When a prediction is available, Commitline says **No conflicts predicted**, **Already merged**, or, for example, **Conflicts predicted in two files** with their names.
It offers:

| Choice | When | What it does |
|---|---|---|
| **Merge** feature **into** main | You're on main | Merges the dragged branch into yours. |
| **Switch to** main **and merge** feature | main is another of your branches | Asks **Switch and merge?**, then switches to main and merges. You stay on main afterwards. |
| **Rebase** feature **onto** main | You're on feature | Opens an [interactive rebase](rebase.md) of your branch onto main. |
| **Open a pull request into** main | The branch is pushed to GitHub or Azure DevOps | Opens the host's new pull request page in your browser. |

**Switch and merge** needs a clean folder: commit or stash your changes first.
Press Escape, or click elsewhere, to close the choices.

![fix/seed-names dropped on main in History: Conflicts predicted in one file, src/seeds.ts, and the choices Merge, Rebase and Open a pull request](/screenshots/merges-drop.png)

## Cherry-pick a commit

Choose a commit in History, then **Cherry-pick** in the Commit view.
Git applies that commit's change to your branch as a new commit.
When the change is already on your branch, Commitline says so, and nothing changes.

## Revert a commit

Choose a commit in History, then **Revert** in the Commit view.
Git makes a new commit on your branch that undoes that commit's change, and history keeps both.

## When it conflicts

A merge, cherry-pick or revert that conflicts stops, and the Git view says so, such as **Merging feature into main**, with:
- **Resolve conflicts**, which opens the Conflicts screen; see [Resolve conflicts](conflicts.md);
- **Commit the merge** (or **Commit the cherry-pick**, **Commit the revert**), which finishes it once no file is in conflict;
- **Skip this commit**, for a cherry-pick or revert, which leaves that commit out, with any resolution you made for it;
- **Abort merge** (or **Abort cherry-pick**, **Abort revert**), which puts everything back as it was before you started.

![The Git view during a merge that stopped: Resolve conflicts, Commit the merge and Abort merge, and src/seeds.ts under Conflicts](/screenshots/merges-conflict.png)

Once every conflict is resolved, the Git view says **Nothing is in conflict**, and that you can commit the merge when you're ready.
Choose **Commit the merge** (or **Commit the cherry-pick**, **Commit the revert**) to finish.
Commitline doesn't start another merge, cherry-pick, revert or rebase while one is in progress.

## Take it back

After a merge, cherry-pick or revert finishes, Ctrl+Z (⌘Z on a Mac) moves your branch back where it was.
See [Undo](undo.md).

Cherry-pick and revert work on one commit at a time.
Cherry-pick and revert predictions need Git 2.40 or later.
Predictions are unavailable if the repository defines a merge driver.
