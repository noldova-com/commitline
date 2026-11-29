/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { ProcessResult } from "../../../processes/process-result.ts";
import { CopyListCheck } from "../../copy-list-check.ts";
import { CheckOutput } from "./check-output.fixture.ts";
import { SampleFolders } from "./sample-folders.fixture.ts";

export class CopyListSample {
  private readonly folders: SampleFolders = new SampleFolders("copy-list-");
  private readonly license: string;
  private readonly readme: string;
  private readonly name: string;

  public constructor(license: string, readme: string, name: string) {
    this.license = license;
    this.readme = readme;
    this.name = name;
  }

  public static listed(...lines: readonly string[]): ProcessResult {
    return new ProcessResult(0, [...lines, "end of copies", ""].join("\n"), "");
  }

  public packed(files: Readonly<Record<string, string>> = { "package/LICENSE": this.license, "package/README.md": this.readme }): ReadonlyMap<string, ReadonlyMap<string, Buffer>> {
    return new Map([[this.name, new Map(Object.entries(files).map(([entry, text]) => [entry, Buffer.from(text)]))]]);
  }

  public async runAsync(result: ProcessResult, archives: () => Promise<ReadonlyMap<string, ReadonlyMap<string, Buffer>>> = async () => await Promise.resolve(this.packed())): Promise<CheckOutput> {
    const root = this.folders.createWith({ "LICENSE": this.license, "src/Sample/README.md": this.readme });
    return await CheckOutput.runAsync(new CopyListCheck(root, async () => await Promise.resolve(result), archives));
  }

  public removeAll(): void {
    this.folders.removeAll();
  }
}
