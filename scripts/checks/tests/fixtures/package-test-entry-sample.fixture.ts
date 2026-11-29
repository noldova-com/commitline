/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import "@noldova/context.core";
import * as testing from "@noldova/context.testing";

import { PackageTestEntry } from "../../package-test-entry.ts";
import { EntryRun } from "./entry-run.fixture.ts";
import { SampleFolders } from "./sample-folders.fixture.ts";

export class PackageTestEntrySample {
  private readonly folders: SampleFolders = new SampleFolders("package-test-entry-");
  private readonly claims: SampleFolders = new SampleFolders("package-test-claims-");

  public static reportPassingClass(environment: NodeJS.ProcessEnv): string {
    let text = "";
    const reporter = new PackageTestEntry([], environment).createReporter(testing, t => { text += t; }, false);
    const method = new testing.TestMethodResult("Sample", "SampleTests", "passesQuietly", undefined, [], testing.TestOutcome.Passed, 2, undefined, undefined);
    reporter.onClassCompleted(new testing.TestClassResult("Sample", "SampleTests", "sample.test.js", [method]));
    return text;
  }

  public createClaims(): string {
    return this.claims.create();
  }

  public async runFilesAsync(environment: NodeJS.ProcessEnv, unloadable: readonly string[] = []): Promise<EntryRun> {
    const folder = this.folders.create();
    const testing = import.meta.resolve("@noldova/context.testing");
    for (const name of ["first", "second", "third"]) {
      const className = `${name.charAt(0).toUpperCase()}${name.slice(1)}Tests`;
      writeFileSync(path.join(folder, `${name}.test.js`), [
        `import { TestClass, TestMethod } from ${JSON.stringify(testing)};`,
        `export class ${className} { passes() {} }`,
        `TestMethod(${className}.prototype.passes);`,
        `TestClass(${className});`,
        ""
      ].join("\n"));
    }
    for (const name of unloadable)
      writeFileSync(path.join(folder, `${name}.test.js`), `throw new Error("${name}.test.js was loaded.");\n`);
    const result = path.join(folder, "result.json");
    const exitCode = await new PackageTestEntry(["@noldova/commitline.sample", folder], { ...environment, [PackageTestEntry.RESULT_VARIABLE]: result,
      [PackageTestEntry.SKIP_DETAILS_VARIABLE]: "true" }).runAsync();
    let files: readonly string[] = [];
    try {
      const written: unknown = JSON.parse(readFileSync(result, "utf8"));
      if (Object.isObject(written) && "files" in written && Array.isArray(written.files))
        files = written.files.map(String).sort();
    }
    catch {
      files = [];
    }
    return new EntryRun(exitCode, files);
  }

  public removeAll(): void {
    this.folders.removeAll();
    this.claims.removeAll();
  }
}
