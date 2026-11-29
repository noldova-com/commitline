/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { ExitedRun } from "../../checks/tests/fixtures/exited-run.fixture.ts";
import { SampleFolders } from "../../checks/tests/fixtures/sample-folders.fixture.ts";
import { SetVersionException } from "../set-version.exception.ts";
import { VersionSetter } from "../version-setter.ts";
import { VersionRoot } from "./fixtures/version-root.fixture.ts";

const folders = new SampleFolders("version-setter-");
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const PREFACE = VersionRoot.PREFACE;
const OLDER = VersionRoot.OLDER;
const CHANGELOG = VersionRoot.CHANGELOG;

describe("VersionSetter", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("sets the version in every file that holds it and the archives' names, and leaves other packages' pins alone", async () => {
    const root = VersionRoot.createIn(folders);

    assert.equal(await new VersionSetter(root.path).setAsync("0.0.3", null), "0.0.2");

    assert.equal(root.read("version.json"), "{ \"version\": \"0.0.3\" }\n");
    assert.equal(root.read("src/noldova.commitline/module.json"), "{\n  \"id\": \"commitline\",\n  \"version\": \"0.0.3\",\n  \"dependencies\": { \"terminal\": \"0.0.2\" }\n}\n");
    for (const file of ["package.json", "src/package.json", "app/package.json", "app/src/noldova.commitline.window.app/package.json"])
      assert.equal(root.readJson(file)["version"], "0.0.3", file);
    assert.deepEqual(root.readJson("app/package.json")["dependencies"], { "@noldova/commitline": "0.0.3", "@noldova/terminal": "0.0.2" });
    assert.equal(root.readJson("src/noldova.commitline.core/package.json")["version"], "__VERSION__");
    assert.deepEqual(root.readJson("package-lock.json"), JSON.parse(VersionRoot.manifest({ name: "@noldova/commitline", version: "0.0.3", lockfileVersion: 3, packages: {
      "": { name: "@noldova/commitline", version: "0.0.3", dependencies: { "@noldova/terminal.protocol": "0.0.2" } },
      "node_modules/@noldova/terminal.protocol": { version: "0.0.2", resolved: "https://registry.example/terminal.protocol-0.0.2.tgz" },
      "src": { name: "@noldova/commitline.angular", version: "0.0.3" }
    } })));
    assert.deepEqual(root.readJson("app/package-lock.json"), JSON.parse(VersionRoot.manifest({ name: "commitline-app", version: "0.0.3", lockfileVersion: 3, packages: {
      "": { name: "commitline-app", version: "0.0.3", dependencies: { "@noldova/commitline": "0.0.3", "@noldova/terminal": "0.0.2" } },
      "node_modules/@noldova/commitline": { version: "0.0.3", resolved: "file:../_packages/noldova-commitline-0.0.3.tgz", dependencies: { "@noldova/commitline.core": "0.0.3" } },
      "node_modules/@noldova/commitline.core": { version: "0.0.3", resolved: "file:../_packages/noldova-commitline.core-0.0.3.tgz" },
      "node_modules/@noldova/terminal": { version: "0.0.2", resolved: "https://registry.example/terminal-0.0.2.tgz" },
      "src/noldova.commitline.window.app": { name: "commitline-app-window", version: "0.0.3" }
    } })));
    assert.equal(root.read("CHANGELOG.md"),
      `${PREFACE}\n## Unreleased\n\n## 0.0.3\n\n### Fixed\n\n- **First fix:** it works.\n  In 0.0.2 it didn't.\n- **Second fix:** it works too.\n\n### Added\n\n- **A feature:** new.\n\n${OLDER}`);
  });

  it("names the version over only the entries a release's commit held, and keeps later ones unreleased under their heading", () => {
    const all = VersionSetter.release(CHANGELOG, "0.0.3", CHANGELOG);
    const released = `${PREFACE}\n## Unreleased\n\n### Fixed\n\n- **First fix:** it works.\n  In 0.0.2 it didn't.\n\n${OLDER}`;

    const changelog = VersionSetter.release(CHANGELOG, "0.0.3", released);

    assert.equal(changelog, `${PREFACE}\n## Unreleased\n\n### Fixed\n\n- **Second fix:** it works too.\n\n### Added\n\n- **A feature:** new.\n\n`
      + `## 0.0.3\n\n### Fixed\n\n- **First fix:** it works.\n  In 0.0.2 it didn't.\n\n${OLDER}`);
    assert.equal(all, `${PREFACE}\n## Unreleased\n\n## 0.0.3\n\n### Fixed\n\n- **First fix:** it works.\n  In 0.0.2 it didn't.\n- **Second fix:** it works too.\n\n### Added\n\n- **A feature:** new.\n\n${OLDER}`);
  });

  it("refuses a changelog without an unreleased section, or whose section holds no entry beyond headings or none the release held, and writes nothing", async () => {
    const root = VersionRoot.createIn(folders, `${PREFACE}\n${OLDER}`);

    await assert.rejects(new VersionSetter(root.path).setAsync("0.0.3", null), new SetVersionException("CHANGELOG.md has no \"## Unreleased\" section, so 0.0.3 would release nothing it names."));
    assert.throws(() => VersionSetter.release(CHANGELOG, "0.0.3", `${PREFACE}\n${OLDER}`), new SetVersionException("The \"## Unreleased\" section of CHANGELOG.md names nothing 0.0.3 releases."));
    for (const section of ["\n", "\n### Fixed\n\n### Added\n"])
      assert.throws(() => VersionSetter.release(`${PREFACE}\n## Unreleased\n${section}\n${OLDER}`, "0.0.3", null), new SetVersionException("The \"## Unreleased\" section of CHANGELOG.md names nothing 0.0.3 releases."));
    assert.equal(root.read("version.json"), "{ \"version\": \"0.0.2\" }\n");
  });

  it("refuses a version that isn't major.minor.patch or isn't newer, and a module file that doesn't hold the current version once", async () => {
    const root = VersionRoot.createIn(folders);
    writeFileSync(path.join(root.path, "src/noldova.commitline/module.json"), "{ \"version\": \"0.0.1\" }\n");

    await assert.rejects(new VersionSetter(root.path).setAsync("0.0.3-beta", null), new SetVersionException("The version must be major.minor.patch, such as 0.0.3, not \"0.0.3-beta\"."));
    for (const older of ["0.0.2", "0.0.1", "0.0.0"])
      await assert.rejects(new VersionSetter(root.path).setAsync(older, null), new SetVersionException(`${older} isn't newer than version.json's 0.0.2.`));
    await assert.rejects(new VersionSetter(root.path).setAsync("0.0.3", null), new SetVersionException("src/noldova.commitline/module.json must hold \"version\": \"0.0.2\" once."));
    assert.equal(root.read("version.json"), "{ \"version\": \"0.0.2\" }\n");
    assert.equal(root.read("CHANGELOG.md"), CHANGELOG);
  });
});

describe("SetVersion", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("sets the version and says what it named, from the released commit's changelog when it names one", async () => {
    const root = VersionRoot.createIn(folders);
    const reads: string[] = [];

    const result = await root.setVersionAsync(["0.0.3", COMMIT], (commit, file) => {
      reads.push(`${commit}:${file}`);
      return CHANGELOG;
    });

    assert.deepEqual([result.exitCode, result.text, reads], [0, `Set the version from 0.0.2 to 0.0.3, and named it over the changelog's entries that ${COMMIT} released.\n`, [`${COMMIT}:CHANGELOG.md`]]);
    assert.equal(root.read("version.json"), "{ \"version\": \"0.0.3\" }\n");
  });

  it("answers missing, extra or malformed arguments with its usage, and a refusal with its reason", async () => {
    const root = VersionRoot.createIn(folders, `${PREFACE}\n${OLDER}`);
    const usage = "Usage: npm run set-version -- <major.minor.patch> [<released commit>]\n";

    assert.deepEqual(await root.setVersionAsync([]), new ExitedRun(2, usage));
    assert.deepEqual(await root.setVersionAsync(["0.0.3", "main"]), new ExitedRun(2, usage));
    assert.deepEqual(await root.setVersionAsync(["0.0.3", COMMIT, "more"]), new ExitedRun(2, usage));
    assert.deepEqual(await root.setVersionAsync(["0.0.3"]), new ExitedRun(1, "CHANGELOG.md has no \"## Unreleased\" section, so 0.0.3 would release nothing it names.\n"));
  });
});
