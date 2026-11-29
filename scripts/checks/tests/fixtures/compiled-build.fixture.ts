/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { PackageBuild } from "../../../packages/package-build.ts";

export class CompiledBuild extends PackageBuild {
  public override async compileTestsReportedAsync(): Promise<boolean> {
    return true;
  }
}
