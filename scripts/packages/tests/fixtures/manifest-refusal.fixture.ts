/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { PackageException } from "../../package.exception.ts";

export class ManifestRefusal {
  private static readonly INVALID: string = "The root package.json must declare a version of the form major.minor.patch, with an optional prerelease such as -rc.1.";

  public static is(error: unknown): boolean {
    return error instanceof PackageException && error.message === ManifestRefusal.INVALID;
  }
}
