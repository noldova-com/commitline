/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export class SampleFolders {
  private readonly prefix: string;
  private readonly folders: string[] = [];

  public constructor(prefix: string) {
    this.prefix = prefix;
  }

  public create(): string {
    const folder = mkdtempSync(path.join(tmpdir(), this.prefix));
    this.folders.push(folder);
    return folder;
  }

  public createWith(files: Readonly<Record<string, string>>): string {
    const folder = this.create();
    for (const [file, text] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
      writeFileSync(path.join(folder, file), text);
    }
    return folder;
  }

  public removeAll(): void {
    for (const folder of this.folders.splice(0))
      rmSync(folder, { recursive: true, force: true });
  }
}
