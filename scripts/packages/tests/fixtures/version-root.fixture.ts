/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { SetVersion } from "../../../set-version.ts";
import { CapturedOutput } from "../../../checks/tests/fixtures/captured-output.fixture.ts";
import { ExitedRun } from "../../../checks/tests/fixtures/exited-run.fixture.ts";
import type { SampleFolders } from "../../../checks/tests/fixtures/sample-folders.fixture.ts";

export class VersionRoot {
  public static readonly PREFACE: string = "# Changelog\n\nIntro.\n";
  public static readonly OLDER: string = "## 0.0.2\n\n- Older fix.\n";
  public static readonly CHANGELOG: string = `${VersionRoot.PREFACE}\n## Unreleased\n\n### Fixed\n\n- **First fix:** it works.\n  In 0.0.2 it didn't.\n- **Second fix:** it works too.\n\n### Added\n\n- **A feature:** new.\n\n${VersionRoot.OLDER}`;

  public readonly path: string;

  private constructor(root: string) {
    this.path = root;
  }

  public static createIn(folders: SampleFolders, changelog: string = VersionRoot.CHANGELOG): VersionRoot {
    const files: Readonly<Record<string, string>> = {
      "version.json": "{ \"version\": \"0.0.2\" }\n",
      "CHANGELOG.md": changelog,
      "src/noldova.commitline/module.json": "{\n  \"id\": \"commitline\",\n  \"version\": \"0.0.2\",\n  \"dependencies\": { \"terminal\": \"0.0.2\" }\n}\n",
      "src/noldova.commitline/package.json": VersionRoot.manifest({ name: "@noldova/commitline", version: "__VERSION__" }),
      "src/noldova.commitline.core/package.json": VersionRoot.manifest({ name: "@noldova/commitline.core", version: "__VERSION__" }),
      "package.json": VersionRoot.manifest({ name: "@noldova/commitline" }),
      "src/package.json": VersionRoot.manifest({ name: "@noldova/commitline.angular" }),
      "app/package.json": VersionRoot.manifest({ name: "commitline-app", dependencies: { "@noldova/commitline": "0.0.2", "@noldova/terminal": "0.0.2" } }),
      "app/src/noldova.commitline.window.app/package.json": VersionRoot.manifest({ name: "commitline-app-window" }),
      "package-lock.json": VersionRoot.manifest({ name: "@noldova/commitline", lockfileVersion: 3, packages: {
        "": { name: "@noldova/commitline", version: "0.0.2", dependencies: { "@noldova/terminal.protocol": "0.0.2" } },
        "node_modules/@noldova/terminal.protocol": { version: "0.0.2", resolved: "https://registry.example/terminal.protocol-0.0.2.tgz" },
        "src": { name: "@noldova/commitline.angular", version: "0.0.2" }
      } }),
      "app/package-lock.json": VersionRoot.manifest({ name: "commitline-app", lockfileVersion: 3, packages: {
        "": { name: "commitline-app", version: "0.0.2", dependencies: { "@noldova/commitline": "0.0.2", "@noldova/terminal": "0.0.2" } },
        "node_modules/@noldova/commitline": { version: "0.0.2", resolved: "file:../_packages/noldova-commitline-0.0.2.tgz", dependencies: { "@noldova/commitline.core": "0.0.2" } },
        "node_modules/@noldova/commitline.core": { version: "0.0.2", resolved: "file:../_packages/noldova-commitline.core-0.0.2.tgz" },
        "node_modules/@noldova/terminal": { version: "0.0.2", resolved: "https://registry.example/terminal-0.0.2.tgz" },
        "src/noldova.commitline.window.app": { name: "commitline-app-window", version: "0.0.2" }
      } })
    };
    return new VersionRoot(folders.createWith(files));
  }

  public static manifest(fields: Readonly<Record<string, unknown>>): string {
    return `${JSON.stringify({ name: "x", version: "0.0.2", ...fields }, null, 2)}\n`;
  }

  public read(file: string): string {
    return readFileSync(path.join(this.path, file), "utf8");
  }

  public readJson(file: string): Record<string, unknown> {
    return JSON.parse(this.read(file));
  }

  public async setVersionAsync(args: readonly string[], readCommitFile: (commit: string, file: string) => string = () => ""): Promise<ExitedRun> {
    const output = new CapturedOutput();
    const exitCode = await new SetVersion(this.path, output.stream, readCommitFile).runAsync(args);
    return new ExitedRun(exitCode, output.text);
  }
}
