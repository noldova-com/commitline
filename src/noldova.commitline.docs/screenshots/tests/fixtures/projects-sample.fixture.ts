/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ExampleProjects } from "../../example-projects.ts";

export class ProjectsSample {
  public readonly folder: string;
  public readonly projects: ExampleProjects;

  public constructor(folder: string, projects: ExampleProjects) {
    this.folder = folder;
    this.projects = projects;
  }
}
