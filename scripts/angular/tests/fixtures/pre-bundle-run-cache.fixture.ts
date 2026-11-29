/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { PreBundleRun } from "../../pre-bundle-run.ts";

export class PreBundleRunCache {
  public static folderOf(directory: string, environment: NodeJS.ProcessEnv): string | undefined {
    return new PreBundleRun(directory, environment).config()?.cacheDir;
  }
}
