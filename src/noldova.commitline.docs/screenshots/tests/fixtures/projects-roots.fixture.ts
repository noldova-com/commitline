/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { ExampleProjects } from "../../example-projects.ts";
import { ProjectsSample } from "./projects-sample.fixture.ts";

export class ProjectsRoots {
  private readonly roots: string[] = [];

  public projectsIn(names: readonly string[]): ProjectsSample {
    const root = mkdtempSync(path.join(tmpdir(), "example-projects-"));
    this.roots.push(root);
    const folder = path.join(root, "Projects");
    mkdirSync(folder);
    for (const name of names)
      mkdirSync(path.join(folder, name));
    return new ProjectsSample(folder, new ExampleProjects(path.join(root, "work"), folder));
  }

  public removeAll(): void {
    for (const root of this.roots.splice(0))
      rmSync(root, { recursive: true, force: true });
  }
}
