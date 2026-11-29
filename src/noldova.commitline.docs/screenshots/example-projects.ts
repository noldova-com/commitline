/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, rename, rm, rmdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { ExamplePerson } from "./example-person.ts";
import { ExampleRepository } from "./example-repository.ts";

export class ExampleProjects {
  public static readonly FOLDER: string = "/Users/Shared/Projects";
  private static readonly SERVER: string = "https://git.example.com/garden/";
  private static readonly OWN_FOLDERS: ReadonlySet<string> = new Set(["garden-planner", "garden-planner-seed-names", "seed-library", "compost-log", "plant-notes", ".remotes"]);

  public readonly home: string;
  public readonly garden: string;
  public readonly seeds: string;
  public readonly compost: string;
  public readonly notes: string;
  public readonly trial: string;
  private readonly folder: string;
  private readonly remotes: string;
  private readonly work: string;

  public constructor(work: string, folder: string) {
    this.work = work;
    this.folder = folder;
    this.home = path.join(work, "home");
    this.garden = path.join(folder, "garden-planner");
    this.seeds = path.join(folder, "seed-library");
    this.compost = path.join(folder, "compost-log");
    this.notes = path.join(folder, "plant-notes");
    this.trial = path.join(folder, "garden-planner-seed-names");
    this.remotes = path.join(folder, ".remotes");
  }

  public async createAsync(): Promise<void> {
    if (existsSync(this.folder)) {
      const entries = await readdir(this.folder);
      if (entries.some(t => !ExampleProjects.OWN_FOLDERS.has(t)))
        throw new Error(`${this.folder} is already there, with ${entries.join(", ")}; the screenshots need it empty.`);
      await rename(this.folder, path.join(os.homedir(), ".Trash", `screenshots-projects-${Date.now()}`));
    }
    await mkdir(this.home, { recursive: true });
    await writeFile(path.join(this.home, ".zshrc"), "PROMPT='%1~ %# '\nzle-line-init() { print >> \"$HOME/.prompts\" }\nzle -N zle-line-init\n");
    await writeFile(path.join(this.home, ".bashrc"), "PS1='\\W \\$ '\n");
    await writeFile(path.join(this.home, ".gitconfig"), `[user]\n\tname = ${ExamplePerson.AVERY.name}\n\temail = ${ExamplePerson.AVERY.email}\n[init]\n\tdefaultBranch = main\n`);
    await this.createGardenAsync();
    await this.createSmallAsync(this.seeds, [
      ["README.md", "# Seed library\n\nSeeds to share, by season.\n", "Start the seed library", ExamplePerson.SKY],
      ["seasons.md", "- Spring: peas, radish\n- Summer: beans, squash\n", "List seeds by season", ExamplePerson.QUINN]
    ]);
    await this.createSmallAsync(this.compost, [
      ["README.md", "# Compost log\n\nWhat went in, and when it was turned.\n", "Start the compost log", ExamplePerson.ROBIN],
      ["log.md", "- Turned the north bin\n", "Turn the north bin", ExamplePerson.ROBIN],
      ["log.md", "- Turned the north bin\n- Added leaves\n", "Add the autumn leaves", ExamplePerson.AVERY]
    ]);
    await mkdir(this.notes, { recursive: true });
    await writeFile(path.join(this.notes, "notes.md"), "# Plant notes\n\nWhat grew well, and what didn't.\n");
  }

  public async removeAsync(): Promise<void> {
    if (!existsSync(this.folder))
      return;
    for (const name of ExampleProjects.OWN_FOLDERS)
      await rm(path.join(this.folder, name), { recursive: true, force: true });
    if ((await readdir(this.folder)).length === 0)
      await rmdir(this.folder);
  }

  public async changeReadmeAsync(): Promise<void> {
    await writeFile(path.join(this.garden, "README.md"), "# Garden planner\n\nPlans beds, seeds, watering and the harvest.\n");
  }

  public async addTrialWorktreeAsync(): Promise<void> {
    new ExampleRepository(this.garden, this.home).git(["worktree", "add", "-q", "-b", "fix/seed-names", this.trial, "v0.2.0^{commit}"]);
    await new ExampleRepository(this.trial, this.home).commitAsync("src/seeds.ts", "export const seeds = [\"Tomato\", \"Basil\"];\n", "Capitalise the seed names", ExamplePerson.QUINN);
  }

  public async putBehindAsync(folder: string, file: string, text: string, message: string, who: ExamplePerson): Promise<void> {
    const name = path.basename(folder);
    const bare = path.join(this.remotes, `${name}.git`);
    await mkdir(this.remotes, { recursive: true });
    execFileSync("git", ["init", "-q", "--bare", "-b", "main", bare]);
    const repository = new ExampleRepository(folder, this.home);
    repository.git(["config", `url.${this.remotes}/.insteadOf`, ExampleProjects.SERVER]);
    repository.git(["remote", "add", "origin", `${ExampleProjects.SERVER}${name}.git`]);
    repository.git(["push", "-q", "-u", "origin", "main"]);
    const other = path.join(this.work, `${name}-other`);
    execFileSync("git", ["clone", "-q", bare, other], { env: { ...process.env, HOME: this.home, GIT_CONFIG_NOSYSTEM: "1" } });
    const clone = new ExampleRepository(other, this.home);
    await clone.commitAsync(file, text, message, who);
    clone.git(["push", "-q", "origin", "main"], who);
  }

  private async createSmallAsync(folder: string, steps: readonly (readonly [string, string, string, ExamplePerson])[]): Promise<void> {
    await mkdir(folder, { recursive: true });
    const repository = new ExampleRepository(folder, this.home);
    repository.git(["init", "-q", "-b", "main"]);
    for (const [file, text, message, who] of steps)
      await repository.commitAsync(file, text, message, who);
  }

  private async createGardenAsync(): Promise<void> {
    const bare = path.join(this.remotes, "garden-planner.git");
    await mkdir(this.garden, { recursive: true });
    await mkdir(this.remotes, { recursive: true });
    execFileSync("git", ["init", "-q", "--bare", "-b", "main", bare]);
    const repository = new ExampleRepository(this.garden, this.home);
    repository.git(["init", "-q", "-b", "main"]);
    repository.git(["config", `url.${this.remotes}/.insteadOf`, ExampleProjects.SERVER]);
    repository.git(["remote", "add", "origin", `${ExampleProjects.SERVER}garden-planner.git`]);
    await repository.commitAsync("README.md", "# Garden planner\n\nPlans beds, seeds and watering for a small garden.\n", "Start the garden planner", ExamplePerson.AVERY);
    await repository.commitAsync("src/beds.ts", "export const beds = [\"north\", \"south\"];\n", "Add the north and south beds", ExamplePerson.ROBIN);
    await repository.commitAsync("src/seeds.ts", "export const seeds = [\"tomato\", \"basil\"];\n", "List the first seeds", ExamplePerson.AVERY);
    repository.git(["tag", "-a", "v0.1.0", "-m", "First plan"]);
    await repository.commitAsync("src/watering.ts", "export const everyDays = 2;\n", "Water every two days", ExamplePerson.SKY);
    repository.git(["switch", "-q", "-c", "fix/bed-names"]);
    await repository.commitAsync("src/beds.ts", "export const beds = [\"North bed\", \"South bed\"];\n", "Name the beds in full", ExamplePerson.QUINN);
    repository.git(["switch", "-q", "main"]);
    repository.git(["merge", "-q", "--no-ff", "fix/bed-names", "-m", "Merge fix/bed-names"], ExamplePerson.ROBIN);
    repository.git(["branch", "-q", "-d", "fix/bed-names"]);
    await repository.commitAsync("src/calendar.ts", "export const lastFrost = \"2027-04-15\";\n", "Add the last frost date", ExamplePerson.AVERY);
    await repository.commitAsync("src/beds.ts", "export const beds = [\"North bed\", \"South bed\", \"Herb corner\"];\n", "Add the herb corner", ExamplePerson.SKY);
    repository.git(["tag", "-a", "v0.2.0", "-m", "Herb corner"]);
    repository.git(["push", "-q", "origin", "main", "--tags"]);
    repository.git(["switch", "-q", "-c", "feature/watering-reminders"]);
    await repository.commitAsync("src/reminders.ts", "export const remindAt = \"07:00\";\n", "Remind at seven to water", ExamplePerson.ROBIN);
    await repository.commitAsync("src/reminders.ts", "export const remindAt = \"07:00\";\nexport const skipWhenRaining = true;\n", "Skip reminders on rainy days", ExamplePerson.ROBIN);
    repository.git(["push", "-q", "-u", "origin", "feature/watering-reminders"]);
    repository.git(["switch", "-q", "main"]);
    await repository.commitAsync("src/seeds.ts", "export const seeds = [\"tomato\", \"basil\", \"chard\"];\n", "Add chard to the seeds", ExamplePerson.QUINN);
    repository.git(["branch", "-q", "--set-upstream-to=origin/main"]);
    await repository.writeAsync("src/seeds.ts", "export const seeds = [\"tomato\", \"basil\", \"chard\", \"kale\"];\n");
    await repository.writeAsync("src/harvest.ts", "export const harvestWeeks = 12;\n");
  }
}
