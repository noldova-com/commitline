/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";

import { PackageCoverage } from "../../package-coverage.ts";
import { CapturedOutput } from "./captured-output.fixture.ts";
import { CoverageMeasure } from "./coverage-measure.fixture.ts";
import { SampleCoverageProject } from "./sample-coverage-project.fixture.ts";
import { SampleFolders } from "./sample-folders.fixture.ts";

export class PackageCoverageSample {
  private readonly folders: SampleFolders = new SampleFolders("package-coverage-");

  public async measureAsync(skipsCoveredDetails: boolean, throughLink: boolean = false): Promise<CoverageMeasure> {
    const folder = this.folders.create();
    const production = path.join(folder, "dist");
    const coverage = path.join(folder, "coverage");
    mkdirSync(production);
    mkdirSync(coverage);
    writeFileSync(path.join(production, "covered-file.js"), "const value = 1;\nglobalThis.coveredValue = value;\n");
    writeFileSync(path.join(production, "uncovered-file.js"), "globalThis.uncoveredValue = 2;\n");
    const run = spawnSync(process.execPath, [path.join(production, "covered-file.js")], { env: { ...process.env, NODE_V8_COVERAGE: coverage } });
    assert.equal(run.status, 0);
    const output = new CapturedOutput();
    const named = path.join(folder, "linked");
    if (throughLink)
      symlinkSync(production, named, "junction");
    const project = throughLink ? named : production;
    const count = await new PackageCoverage(skipsCoveredDetails).measureAsync(coverage, [new SampleCoverageProject("sample", project, project)], output.stream);
    return new CoverageMeasure(output.text, count.covered, count.total);
  }

  public removeAll(): void {
    this.folders.removeAll();
  }
}
