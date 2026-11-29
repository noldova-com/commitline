/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

import { ShortScreenshotNames } from "../../angular/short-screenshot-names.ts";
import { ProcessResult } from "../../processes/process-result.ts";
import { FailureScreenshotCheck } from "../failure-screenshot-check.ts";
import { CapturedOutput } from "./fixtures/captured-output.fixture.ts";
import { FailureScreenshotSample } from "./fixtures/failure-screenshot-sample.fixture.ts";
import { ThrowingAngularProject } from "./fixtures/throwing-angular-project.fixture.ts";

const longName = `${"fails-with-a-title-past-what-a-file-name-may-hold-".repeat(6)}and-keeps-its-screenshot-1.png`;
const shortName = path.basename(ShortScreenshotNames.shorten(longName));
const folder = path.join(path.sep, "work", "failure-screenshots", "long-title.fixture.ts");
const logLine = `Screenshot of "${longName}": ${path.join(folder, shortName)}`;
const noTest = new ProcessResult(1, " Test Files  (1)\n\u001b[2m      Tests \u001b[22m \u001b[2mno tests\u001b[22m\n Errors  1 error\npage.goto: net::ERR_NO_BUFFER_SPACE\n", "");
const netstatText = ["", "Active Connections", "", "  Proto  Local Address          Foreign Address        State",
  "  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING", "  TCP    127.0.0.1:24315        127.0.0.1:50001        TIME_WAIT",
  "  TCP    127.0.0.1:50002        127.0.0.1:24315        TIME_WAIT", "  TCP    127.0.0.1:50003        127.0.0.1:24315        ESTABLISHED",
  "  TCP    [::1]:24315            [::1]:50004            TIME_WAIT", "  UDP    0.0.0.0:5353           *:*                    ", ""].join("\r\n");
const sockets = new ProcessResult(0, netstatText, "");
const sample = new FailureScreenshotSample(noTest, shortName, sockets);

describe("FailureScreenshotCheck", () => {
  it("passes a failed run that saved one screenshot under the cut name and logged the long name beside its path", () => {
    assert.deepEqual(FailureScreenshotCheck.findingsOf(FailureScreenshotSample.failed(logLine), [shortName]), []);
  });

  it("fails a run that didn't fail its one test, whatever it saved", () => {
    const findings = FailureScreenshotCheck.findingsOf(new ProcessResult(0, logLine, ""), [shortName]);

    assert.equal(findings.length, 1);
    assert.match(findings[0] ?? "", /^The fixture's run should fail its one test and exit with 1, but exited with 0:/u);
  });

  it("fails a run that saved no screenshot, two, or one under the long name", () => {
    for (const files of [[], [shortName, "other.png"], [longName]]) {
      const findings = FailureScreenshotCheck.findingsOf(FailureScreenshotSample.failed(logLine), files);

      assert.equal(findings.some(t => t.startsWith("The failed test should leave one screenshot named with the start of its title and 16 hexadecimal digits")), true,
        JSON.stringify(files));
    }
  });

  it("fails a run that ran no test, as when its browser page can't open, with that reason alone", () => {
    const findings = FailureScreenshotCheck.findingsOf(noTest, []);

    assert.deepEqual(findings.map(t => t.split(":")[0]), ["The fixture's run should fail its one test, but ran no test, as when its browser page can't open"]);
  });

  it("runs the fixture once and fails a run that ran no test with that reason, and passes a run that failed its test as it should", async () => {
    const none = await sample.runAsync([noTest, FailureScreenshotSample.failed(logLine)]);
    const ran = await sample.runAsync([FailureScreenshotSample.failed(logLine)]);

    assert.deepEqual([none.passed, none.runs, ran.passed, ran.runs], [false, 1, true, 1]);
    assert.match(none.written, /^The fixture's run should fail its one test, but ran no test, as when its browser page can't open:/mu);
  });

  it("counts netstat's TCP connections by state, most first, over IPv4 and IPv6, and says none when it lists none", () => {
    assert.deepEqual([FailureScreenshotCheck.socketStatesOf(netstatText), FailureScreenshotCheck.socketStatesOf("Active Connections\r\n")],
      ["TIME_WAIT 3, ESTABLISHED 1, LISTENING 1", "none"]);
  });

  it("prints Windows' TCP connections by state after a run that failed the check in any way, and asks netstat only then and only on Windows", async () => {
    const windows = await sample.runAsync([noTest], "win32");
    const passing = await sample.runAsync([new ProcessResult(0, logLine, "")], "win32");
    const ran = await sample.runAsync([FailureScreenshotSample.failed(logLine)], "win32");
    const linux = await sample.runAsync([noTest], "linux");

    assert.deepEqual([windows.passed, windows.netstatRuns, passing.passed, passing.netstatRuns, ran.passed, ran.netstatRuns, linux.passed, linux.netstatRuns],
      [false, 1, false, 1, true, 0, false, 0]);
    assert.match(windows.written, /^Windows' TCP connections by state after that run, from netstat: TIME_WAIT 3, ESTABLISHED 1, LISTENING 1\.$/mu);
    assert.match(passing.written, /^Windows' TCP connections by state after that run, from netstat: TIME_WAIT 3, ESTABLISHED 1, LISTENING 1\.$/mu);
    assert.doesNotMatch(`${ran.written}${linux.written}`, /netstat/u);
  });

  it("still fails a run that ran no test for that reason when netstat exits with an error or can't start, and says which", async () => {
    const exited = await sample.runAsync([noTest], "win32", new ProcessResult(1, "", "The requested operation requires elevation."));
    const failedToStart = await sample.runAsync([noTest], "win32", new Error(`"netstat" could not start.`));

    assert.deepEqual([exited.passed, failedToStart.passed], [false, false]);
    assert.match(exited.written, /^netstat couldn't list Windows' TCP connections after that run, and exited with 1:\nThe requested operation requires elevation\.$/mu);
    assert.match(failedToStart.written, /^netstat couldn't list Windows' TCP connections after that run: "netstat" could not start\.$/mu);
    assert.match(failedToStart.written, /^The fixture's run should fail its one test, but ran no test/mu);
  });

  it("prepares the Angular project's browser before the fixture runs, and fails without running it, naming why, when the project isn't installed", async () => {
    const none = await sample.runAsync([FailureScreenshotSample.failed(logLine)]);
    const uninstalled = await sample.runAsync([FailureScreenshotSample.failed(logLine)], "linux", sockets, true);

    assert.deepEqual([none.passed, none.runs, uninstalled.passed, uninstalled.runs, uninstalled.netstatRuns], [true, 1, false, 0, 0]);
    assert.match(none.written, /^No Angular project under src\/; there is nothing to prepare\.\n/u);
    assert.equal(uninstalled.written, "The Angular project in src/ isn't installed; npm ci --no-audit --no-fund in the root installs it.\n");
  });

  it("lets a failure other than a process's out of the browser install, without running the fixture or netstat", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "failure-screenshot-check-"));
    try {
      const runner = sample.createRunner([FailureScreenshotSample.failed(logLine)], sockets);
      const failure = new RangeError("The install's own failure.");
      const project = new ThrowingAngularProject(root, runner, failure);
      const output = new CapturedOutput().stream;

      await assert.rejects(new FailureScreenshotCheck(root, runner, project, "win32").runAsync(output), failure);
      assert.deepEqual([runner.runs, runner.netstatRuns], [0, 0]);
    }
    finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("fails a run that didn't log the long name, logged a name that fits, or logged another file's path", () => {
    for (const output of ["", `Screenshot of "short.png": ${path.join(folder, shortName)}`, `Screenshot of "${longName}": ${path.join(folder, "other.png")}`]) {
      const findings = FailureScreenshotCheck.findingsOf(FailureScreenshotSample.failed(output), [shortName]);

      assert.deepEqual(findings.map(t => t.split(":")[0]), [`The run should print "Screenshot of" the test's name, past 255 bytes, beside the saved screenshot's path`], output);
    }
  });
});
