/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ICoverageProject } from "../../interfaces/i-coverage-project.ts";

export class SampleCoverageProject implements ICoverageProject {
  public readonly name: string;
  public readonly productionDirectory: string;
  public readonly sourceDirectory: string;

  public constructor(name: string, productionDirectory: string, sourceDirectory: string) {
    this.name = name;
    this.productionDirectory = productionDirectory;
    this.sourceDirectory = sourceDirectory;
  }
}
