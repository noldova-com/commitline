/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import { DependencySchedule } from "../../dependency-schedule.ts";
import { Gate } from "./gate.fixture.ts";
import type { ScheduleItem } from "./schedule-item.fixture.ts";

export class GatedTasks {
  public readonly started: string[] = [];
  public readonly finished: string[] = [];
  private readonly gates: Map<string, Gate> = new Map();
  private readonly starts: Map<string, Gate> = new Map();

  public constructor(names: readonly string[]) {
    for (const name of names) {
      this.gates.set(name, new Gate());
      this.starts.set(name, new Gate());
    }
  }

  public scheduleAsync(items: readonly ScheduleItem[], limit: number): Promise<void> {
    return new DependencySchedule(items, t => t.name, t => t.dependencies, limit).runAsync(async t => await this.runAsync(t), t => GatedTasks.cycle(t));
  }

  public async runAsync(item: ScheduleItem): Promise<void> {
    this.started.push(item.name);
    this.gateOf(this.starts, item.name).open();
    await this.gateOf(this.gates, item.name).promise;
    this.finished.push(item.name);
  }

  public async startOfAsync(name: string): Promise<void> {
    await this.gateOf(this.starts, name).promise;
  }

  public finish(name: string): void {
    this.gateOf(this.gates, name).open();
  }

  public fail(name: string, error: Error): void {
    this.gateOf(this.gates, name).fail(error);
  }

  private static cycle(names: readonly string[]): Error {
    return new Error(`cycle: ${names.join(", ")}`);
  }

  private gateOf(gates: ReadonlyMap<string, Gate>, name: string): Gate {
    const gate = gates.get(name);
    if (Object.isUndefined(gate))
      throw new Error(`No gate for ${name}.`);
    return gate;
  }
}
