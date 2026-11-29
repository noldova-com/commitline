/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { ChildStageSample } from "./fixtures/child-stage-sample.fixture.ts";
import { SampleFolders } from "./fixtures/sample-folders.fixture.ts";

const folders = new SampleFolders("child-stage-");

const NO_RESULTS: string = ChildStageSample.ended("ended with exit code 0 without their results");
const FAILED: string = ChildStageSample.ended("ended with exit code 1, so their results don't count");

describe("ChildStage", () => {
  afterEach(() => {
    folders.removeAll();
  });

  it("gives the results its process wrote, and passes the process's output on and keeps it in its log", async () => {
    const sample = ChildStageSample.create(folders, `process.stdout.write("Documents: passed\\n");\n${ChildStageSample.writing("[true,false]")}`);

    const { results, text } = await sample.runAsync();

    assert.deepEqual(results, [true, false]);
    assert.equal(text, "Documents: passed\n");
    assert.equal(readFileSync(sample.log, "utf8"), "Documents: passed\n");
  });

  it("fails every check, after the process's own output and with its exit code, when the process fails", async () => {
    const sample = ChildStageSample.create(folders, "process.stderr.write(\"The API server stopped.\\n\");\nprocess.exitCode = 3;\n");

    const { results, text } = await sample.runAsync();

    assert.deepEqual(results, [false, false]);
    assert.match(text, /^The API server stopped\.\n/);
    assert.ok(text.endsWith(ChildStageSample.ended("ended with exit code 3, so their results don't count")));
  });

  it("fails every check when its process fails after writing results, or ends without writing them over an earlier run's", async () => {
    const failing = ChildStageSample.create(folders, `${ChildStageSample.writing("[true,true]")}process.exitCode = 1;\n`);
    const leaving = ChildStageSample.create(folders, "process.exitCode = 0;\n");
    mkdirSync(path.dirname(leaving.results), { recursive: true });
    writeFileSync(leaving.results, "[true,true]");

    const found = [await failing.runAsync(), await leaving.runAsync()];

    assert.deepEqual(found.map(t => t.results), [[false, false], [false, false]]);
    assert.deepEqual(found.map(t => t.text), [FAILED, NO_RESULTS]);
  });

  it("fails every check when the results aren't one true or false for each check", async () => {
    const found = await Promise.all(["[true]", "[true,\"yes\"]", "{}", "not JSON"].map(async t => await ChildStageSample.create(folders, ChildStageSample.writing(t)).runAsync()));

    assert.deepEqual(found.map(t => t.results), [[false, false], [false, false], [false, false], [false, false]]);
    assert.deepEqual(found.map(t => t.text), [NO_RESULTS, NO_RESULTS, NO_RESULTS, NO_RESULTS]);
  });

  it("names the signal or exit code its process was killed with, and fails every check even when it wrote their results first", async () => {
    const sample = ChildStageSample.create(folders, `${ChildStageSample.writing("[true,true]")}process.kill(process.pid, "SIGKILL");\n`);

    const { results, text } = await sample.runAsync();

    assert.deepEqual(results, [false, false]);
    assert.equal(text, process.platform === "win32" ? FAILED : ChildStageSample.ended("ended on signal SIGKILL, so their results don't count"));
  });

  it("stops its process at its limit, fails every check and says so, and returns once the process has exited", async () => {
    const sample = ChildStageSample.create(folders, "process.stdout.write(`pid ${process.pid}\\n`);\nsetInterval(() => undefined, 1000);\n", 5000);

    const { results, text } = await sample.runAsync();

    assert.deepEqual(results, [false, false]);
    assert.ok(text.endsWith(ChildStageSample.ended("was stopped at its limit of 5 s")));
    const pid = Number(/pid (\d+)/.exec(text)?.[1]);
    assert.throws(() => process.kill(pid, 0), { code: "ESRCH" });
  });

  it("returns only once its process has exited, so the next stage starts without it", async () => {
    const sample = ChildStageSample.create(folders, `${ChildStageSample.writing("[true,true]")}process.stdout.write(\`pid \${process.pid}\\n\`);\nconst until = Date.now() + 300;\nwhile (Date.now() < until);\nprocess.stdout.write("leaving\\n");\n`);

    const { results, text } = await sample.runAsync();

    assert.deepEqual(results, [true, true]);
    assert.match(text, /leaving\n$/);
    const pid = Number(/pid (\d+)/.exec(text)?.[1]);
    assert.throws(() => process.kill(pid, 0), { code: "ESRCH" });
  });
});
