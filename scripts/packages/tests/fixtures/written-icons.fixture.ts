/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { AppIcons } from "../../app-icons.ts";

export class WrittenIcons {
  public static read(app: string, ...segments: readonly string[]): string {
    return readFileSync(path.join(app, ...AppIcons.FOLDER.split("/"), ...segments), "utf8");
  }
}
