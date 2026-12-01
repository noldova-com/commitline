# Discard and checkpoints

Discarding throws away a file's changes in your working folder.
Before it does, Commitline keeps a checkpoint, a copy of the files it discards, so you can take the discard back.

## Discard a file's changes

1. In the Git view, under **Changes**, point at the file and choose its discard button; its tooltip reads **Discard changes to** and the file's name.
2. Commitline asks **Discard changes?** and says what will happen:
   - for a file Git tracks, its changes are lost, and it goes back to what's staged;
   - for a new file Git doesn't track yet, discarding deletes it.
3. Choose **Discard**.

![Discard changes? for README.md, with Cancel and Discard](/screenshots/discard-confirm.png)

You discard one file at a time; there's no Discard all.
A staged change isn't touched: unstage it first if you want it gone too.

## Take a discard back

After a discard, the Git view says **Discarded the changes to** the file, with **Undo** and **Dismiss**.
**Undo** puts back only the files you discarded; every other file, what's staged and your branches stay as they are.
It checks only those files: when one of them changed since the discard, Commitline says so and puts nothing back, while changes elsewhere don't stop it.

An undo waits at most 2 minutes for the checkpoint to be read, and 2 minutes for it to put the files back.
When reading it takes longer, nothing is put back, and Commitline says to try again.
When putting the files back takes longer, Commitline says the checkpoint may still be putting files back, and refuses other changes to that repository until it's done.

![The Git view after a discard: Discarded the changes to README.md, with Undo and Dismiss](/screenshots/discard-undo.png)

You can also take it back later with Ctrl+Z (⌘Z on a Mac), or from **Recent actions**, while Commitline is still running; see [Undo](undo.md).

## Checkpoints

A checkpoint is a copy of the files a discard changes, taken just before it; the rest of the working folder isn't copied, so large files elsewhere in it don't stop a discard.
- It's kept in Commitline's own data folder, never in your repository, and never touches your branches, commits, stashes or Git settings.
- Each `.git` folder is left out, and so are files over 10 MiB.
- When the files you discard add up to more than 1 GiB, no checkpoint is taken, and then nothing is discarded; Commitline says so and suggests discarding fewer files.
- Commitline needs 2 GiB of free disk space beyond what a checkpoint adds.
  With less, it says **Checkpoints paused**, and nothing is discarded.
- When taking the checkpoint takes more than 2 minutes, nothing is discarded, and Commitline says to try again.

**Settings › Checkpoints › Follow .gitignore files** leaves out the files your `.gitignore` files ignore.
It's off by default, so a checkpoint keeps them too.

Checkpoints stay until they're deleted.

A stash's **Apply** and **Pop** take a checkpoint of the files the stash changes the same way.
Commitline's other actions take back their changes with Git itself; see [Undo](undo.md).

## Without checkpoints

Checkpoints are a module, and **View › Modules…** can turn them off.
Then **Discard changes?** says **This can't be undone.**, and a discard is final.
