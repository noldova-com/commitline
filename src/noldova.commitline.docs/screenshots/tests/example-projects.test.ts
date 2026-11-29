/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { ExampleProjects } from "../example-projects.ts";

const roots: string[] = [];

const projectsIn = (names: readonly string[]): { readonly folder: string; readonly projects: ExampleProjects } => {
  const root = mkdtempSync(path.join(tmpdir(), "example-projects-"));
  roots.push(root);
  const folder = path.join(root, "Projects");
  mkdirSync(folder);
  for (const name of names)
    mkdirSync(path.join(folder, name));
  return { folder, projects: new ExampleProjects(path.join(root, "work"), folder) };
};

describe("ExampleProjects", () => {
  afterEach(() => {
    for (const root of roots.splice(0))
      rmSync(root, { recursive: true, force: true });
  });

  it("refuses a projects folder that holds a file of its own, and leaves the folder as it was", async () => {
    const { folder, projects } = projectsIn(["garden-planner"]);
    writeFileSync(path.join(folder, "mine.txt"), "my own work\n");

    await assert.rejects(projects.createAsync(), /is already there, with .*mine\.txt; the screenshots need it empty\./u);

    assert.deepEqual(readdirSync(folder).sort(), ["garden-planner", "mine.txt"]);
    assert.equal(readFileSync(path.join(folder, "mine.txt"), "utf8"), "my own work\n");
  });

  it("removes only the folders it makes, and keeps a file of its own", async () => {
    const { folder, projects } = projectsIn(["garden-planner", "seed-library", ".remotes"]);
    writeFileSync(path.join(folder, "mine.txt"), "my own work\n");

    await projects.removeAsync();

    assert.deepEqual(readdirSync(folder), ["mine.txt"]);
    assert.equal(readFileSync(path.join(folder, "mine.txt"), "utf8"), "my own work\n");
  });

  it("removes the projects folder once only its own folders were in it", async () => {
    const { folder, projects } = projectsIn(["garden-planner", "garden-planner-seed-names", "seed-library", "compost-log", "plant-notes", ".remotes"]);

    await projects.removeAsync();

    assert.equal(existsSync(folder), false);
  });
});
