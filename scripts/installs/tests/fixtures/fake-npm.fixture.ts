/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { SampleFolders } from "../../../checks/tests/fixtures/sample-folders.fixture.ts";

export class FakeNpm {
  public readonly root: string;
  public readonly npm: string;
  public readonly record: string;

  private constructor(root: string, npm: string, record: string) {
    this.root = root;
    this.npm = npm;
    this.record = record;
  }

  public static createIn(folders: SampleFolders): FakeNpm {
    const folder = folders.create();
    const root = path.join(folder, "root");
    mkdirSync(root);
    const record = path.join(folder, "npm-call.json");
    const npm = path.join(folder, "npm-cli.js");
    writeFileSync(npm, [
      "const fs = require(\"node:fs\");",
      "const path = require(\"node:path\");",
      `const record = ${JSON.stringify(record)};`,
      "const calls = fs.existsSync(record) ? JSON.parse(fs.readFileSync(record, \"utf8\")) : [];",
      "calls.push({ values: process.argv.slice(2), directory: process.cwd(), logs: process.env.npm_config_logs_dir });",
      "fs.writeFileSync(record, JSON.stringify(calls));",
      "const results = JSON.parse(process.env.FAKE_NPM_RESULTS ?? '[{\"exitCode\":0}]');",
      "const result = results[Math.min(calls.length, results.length) - 1];",
      "fs.writeFileSync(path.join(process.env.npm_config_logs_dir, \"2026-11-20T00_00_00_000Z-debug-0.log\"), (result.log ?? []).join(\"\\n\"));",
      "process.exitCode = result.exitCode;"
    ].join("\n"));
    return new FakeNpm(root, npm, record);
  }
}
