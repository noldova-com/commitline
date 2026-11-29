/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GatedTasks } from "./fixtures/gated-tasks.fixture.ts";
import { ScheduleItem } from "./fixtures/schedule-item.fixture.ts";

describe("DependencySchedule", () => {
  it("runs independent items at the same time and an item only after its dependencies finish", async () => {
    const tasks = new GatedTasks(["a", "b", "c", "d"]);
    const run = tasks.scheduleAsync([new ScheduleItem("a"), new ScheduleItem("b"), new ScheduleItem("c", "a"), new ScheduleItem("d", "a", "b")], 4);

    await tasks.startOfAsync("a");
    await tasks.startOfAsync("b");
    assert.deepEqual(tasks.started, ["a", "b"]);

    tasks.finish("a");
    await tasks.startOfAsync("c");
    assert.deepEqual(tasks.started, ["a", "b", "c"]);

    tasks.finish("b");
    await tasks.startOfAsync("d");
    tasks.finish("c");
    tasks.finish("d");
    await run;
    assert.deepEqual(tasks.started, ["a", "b", "c", "d"]);
    assert.deepEqual(tasks.finished, ["a", "b", "c", "d"]);
  });

  it("runs no more items at once than its limit, starting the next in the given order", async () => {
    const tasks = new GatedTasks(["a", "b", "c"]);
    const run = tasks.scheduleAsync([new ScheduleItem("a"), new ScheduleItem("b"), new ScheduleItem("c")], 2);

    await tasks.startOfAsync("a");
    await tasks.startOfAsync("b");
    assert.deepEqual(tasks.started, ["a", "b"]);

    tasks.finish("b");
    await tasks.startOfAsync("c");
    tasks.finish("a");
    tasks.finish("c");
    await run;
    assert.deepEqual(tasks.started, ["a", "b", "c"]);
  });

  it("runs one item at a time with a limit below one", async () => {
    const tasks = new GatedTasks(["a", "b"]);
    const run = tasks.scheduleAsync([new ScheduleItem("a"), new ScheduleItem("b")], 0);

    await tasks.startOfAsync("a");
    assert.deepEqual(tasks.started, ["a"]);
    tasks.finish("a");
    await tasks.startOfAsync("b");
    tasks.finish("b");
    await run;
  });

  it("starts nothing after a failure, lets the running items finish, then throws the first failure", async () => {
    const failure = new Error("a failed");
    const tasks = new GatedTasks(["a", "b", "c", "d"]);
    const events: string[] = [];
    const run = tasks.scheduleAsync([new ScheduleItem("a"), new ScheduleItem("b"), new ScheduleItem("c"), new ScheduleItem("d", "a")], 2)
      .catch((error: unknown) => {
        events.push("rejected");
        throw error;
      });

    await tasks.startOfAsync("a");
    await tasks.startOfAsync("b");
    tasks.fail("a", failure);
    await new Promise<void>(resolve => setImmediate(resolve));
    assert.deepEqual(events, []);

    tasks.finish("b");
    await assert.rejects(run, failure);
    assert.deepEqual(tasks.started, ["a", "b"]);
    assert.deepEqual(tasks.finished, ["b"]);
    assert.deepEqual(events, ["rejected"]);
  });

  it("throws the cycle's error, naming the items left, when no item can start", async () => {
    const tasks = new GatedTasks(["a", "b", "c"]);
    const run = tasks.scheduleAsync([new ScheduleItem("a"), new ScheduleItem("b", "c"), new ScheduleItem("c", "b")], 2);

    await tasks.startOfAsync("a");
    tasks.finish("a");
    await assert.rejects(run, { message: "cycle: b, c" });
    assert.deepEqual(tasks.started, ["a"]);
  });

  it("finishes at once with no items", async () => {
    const tasks = new GatedTasks([]);
    await tasks.scheduleAsync([], 2);
    assert.deepEqual(tasks.started, []);
  });
});
