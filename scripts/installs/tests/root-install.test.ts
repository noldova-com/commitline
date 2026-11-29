/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { existsSync, mkdirSync, realpathSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { SampleFolders } from "../../checks/tests/fixtures/sample-folders.fixture.ts";
import { FakeNpm } from "./fixtures/fake-npm.fixture.ts";
import { InstallRun } from "./fixtures/install-run.fixture.ts";
import { NpmAttempt } from "./fixtures/npm-attempt.fixture.ts";
import { NpmCall } from "./fixtures/npm-call.fixture.ts";

const folders = new SampleFolders("root-install-");

const REQUESTS: readonly string[] = Array.from({ length: 7 }, (_, t) => `${t + 1} http fetch GET 200 https://registry.npmjs.org/package-${t}/-/package-${t}-1.0.0.tgz 12ms (cache miss)`);
const STALLED: readonly string[] = [...REQUESTS, "8 error code ETIMEDOUT", "9 error syscall read", "10 error errno -60"];
const ABORTED: readonly string[] = [...REQUESTS, "8 error code ECONNRESET", "9 error network aborted"];
const CONNECTING: readonly string[] = [...REQUESTS, "8 error code ETIMEDOUT", "9 error syscall connect", "10 error errno -60"];
const OTHER: readonly string[] = [...REQUESTS, "8 error code EINTEGRITY", "9 error syscall read"];

describe("RootInstall", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("runs npm ci with install scripts off in the root when the root has no node_modules", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);

    const { exitCode, text } = await InstallRun.runAsync(root, { ...process.env, npm_execpath: npm, FAKE_NPM_RESULTS: NpmAttempt.resultsOf(new NpmAttempt(0)) });

    assert.equal(exitCode, 0);
    assert.equal(text, "The root has no node_modules, so npm ci installs the root's and src/'s packages first, with install scripts off.\n");
    const [call, ...rest] = NpmCall.readAll(record);
    assert.deepEqual(rest, []);
    assert.deepEqual(call?.values, ["ci", "--ignore-scripts", "--no-audit", "--no-fund"]);
    assert.equal(realpathSync(call?.directory ?? ""), realpathSync(root));
    assert.equal(existsSync(call?.logs ?? ""), false);
  });

  it("returns npm ci's exit code at once when the install fails for another reason than the network", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);

    const { exitCode, text, waits } = await InstallRun.runAsync(root, { ...process.env, npm_execpath: npm, FAKE_NPM_RESULTS: NpmAttempt.resultsOf(new NpmAttempt(3, OTHER), new NpmAttempt(0)) });

    assert.deepEqual([exitCode, NpmCall.readAll(record).length, waits], [3, 1, []]);
    assert.equal(text.includes("runs once more"), false);
  });

  it("returns npm ci's exit code at once when a connection timed out before any read", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);

    const { exitCode, waits } = await InstallRun.runAsync(root, { ...process.env, npm_execpath: npm, FAKE_NPM_RESULTS: NpmAttempt.resultsOf(new NpmAttempt(1, CONNECTING), new NpmAttempt(0)) });

    assert.deepEqual([exitCode, NpmCall.readAll(record).length, waits], [1, 1, []]);
  });

  it("runs npm ci once more after a pause when a read stalled, says so with the last requests, and passes when the second try does", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);

    const { exitCode, text, waits } = await InstallRun.runAsync(root, { ...process.env, npm_execpath: npm, FAKE_NPM_RESULTS: NpmAttempt.resultsOf(new NpmAttempt(1, STALLED), new NpmAttempt(0)) });

    const calls = NpmCall.readAll(record);
    assert.deepEqual([exitCode, calls.length, waits], [0, 2, [5000]]);
    assert.deepEqual(calls.map(t => t.values), [["ci", "--ignore-scripts", "--no-audit", "--no-fund"], ["ci", "--ignore-scripts", "--no-audit", "--no-fund"]]);
    assert.equal(text, "The root has no node_modules, so npm ci installs the root's and src/'s packages first, with install scripts off.\n"
      + "npm ci stopped on a read that stalled or a connection that was reset, which npm doesn't retry, so it runs once more in 5 seconds. Its last requests:\n"
      + REQUESTS.slice(-5).map(t => `${t}\n`).join(""));
  });

  it("fails with the second try's exit code when npm ci stops on the network twice, and tries no third time", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);

    const { exitCode, waits } = await InstallRun.runAsync(root, { ...process.env, npm_execpath: npm, FAKE_NPM_RESULTS: NpmAttempt.resultsOf(new NpmAttempt(1, ABORTED), new NpmAttempt(2, STALLED), new NpmAttempt(0)) });

    assert.deepEqual([exitCode, NpmCall.readAll(record).length, waits], [2, 2, [5000]]);
  });

  it("runs npm ci with install scripts on for install:root, though the root has node_modules, and says nothing first", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);
    mkdirSync(path.join(root, "node_modules"));

    const { exitCode, text } = await InstallRun.runAsync(root, { ...process.env, npm_execpath: npm, FAKE_NPM_RESULTS: NpmAttempt.resultsOf(new NpmAttempt(0)) }, true);

    assert.deepEqual([exitCode, text], [0, ""]);
    assert.deepEqual(NpmCall.readAll(record).map(t => t.values), [["ci", "--no-audit", "--no-fund"]]);
  });

  it("runs install:root's npm ci once more after a pause when a connection was reset, with install scripts on both times", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);

    const { exitCode, text, waits } = await InstallRun.runAsync(root, { ...process.env, npm_execpath: npm, FAKE_NPM_RESULTS: NpmAttempt.resultsOf(new NpmAttempt(1, ABORTED), new NpmAttempt(0)) }, true);

    assert.deepEqual([exitCode, waits], [0, [5000]]);
    assert.deepEqual(NpmCall.readAll(record).map(t => t.values), [["ci", "--no-audit", "--no-fund"], ["ci", "--no-audit", "--no-fund"]]);
    assert.equal(text.startsWith("npm ci stopped on a read that stalled or a connection that was reset"), true);
  });

  it("fails install:root with a reason when npm_execpath is not set", async () => {
    const { root, record } = FakeNpm.createIn(folders);
    const environment = { ...process.env };
    delete environment["npm_execpath"];

    const { exitCode, text } = await InstallRun.runAsync(root, environment, true);

    assert.deepEqual([exitCode, text], [1, "npm_execpath is not set; run npm run install:root, which runs npm ci through npm.\n"]);
    assert.equal(existsSync(record), false);
  });

  it("runs nothing when the root already has node_modules", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);
    mkdirSync(path.join(root, "node_modules"));

    const { exitCode, text } = await InstallRun.runAsync(root, { ...process.env, npm_execpath: npm });

    assert.equal(exitCode, 0);
    assert.equal(text, "");
    assert.equal(existsSync(record), false);
  });

  it("fails with a reason when npm_execpath is not set", async () => {
    const { root, record } = FakeNpm.createIn(folders);
    const environment = { ...process.env };
    delete environment["npm_execpath"];

    const { exitCode, text } = await InstallRun.runAsync(root, environment);

    assert.equal(exitCode, 1);
    assert.equal(text, "The root has no node_modules and npm_execpath is not set; run npm run build, which installs the packages through npm.\n");
    assert.equal(existsSync(record), false);
  });

  it("rejects when npm can't start in the root", async () => {
    const { root, npm, record } = FakeNpm.createIn(folders);
    const missing = path.join(root, "missing");

    await assert.rejects(InstallRun.runAsync(missing, { ...process.env, npm_execpath: npm }), { code: "ENOENT" });
    assert.equal(existsSync(record), false);
  });
});
