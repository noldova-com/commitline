/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { ReadingStageSample } from "./fixtures/reading-stage-sample.fixture.ts";

const samples = new ReadingStageSample("reading-stage-");

describe("npm test's checks that read", () => {
  afterEach(() => {
    samples.removeAll();
  });

  it("run in a process of their own, and when it fails the run fails with its output and stops before the checks that build", async () => {
    const { exitCode, text } = await samples.runStageAsync("process.stderr.write(\"The API server stopped.\\n\");\nprocess.exitCode = 2;\n", [], {});

    assert.equal(exitCode, 1);
    assert.match(text, /^The API server stopped\.\n/);
    assert.match(text, /The \d+ checks ran in a process of their own, which ended with exit code 2, so their results don't count; its output is above and in _build[\\/]reading-checks\.log\./);
    assert.match(text, /\nStopped before the \d+ checks that build, compile or run tests, because a check above failed: Angular cdk copy rules, Packages,/);
    assert.match(text, /\n0 of \d+ checks passed\.\n$/);
  });
});
