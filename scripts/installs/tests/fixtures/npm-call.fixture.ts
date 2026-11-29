/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { readFileSync } from "node:fs";

import { JsonFields } from "../../../totals/json-fields.ts";

export class NpmCall {
  private static readonly CALLS: string = "calls";

  public readonly values: readonly string[];
  public readonly directory: string;
  public readonly logs: string;

  public constructor(values: readonly string[], directory: string, logs: string) {
    this.values = values;
    this.directory = directory;
    this.logs = logs;
  }

  public static readAll(record: string): readonly NpmCall[] {
    const calls = new JsonFields({ [NpmCall.CALLS]: JSON.parse(readFileSync(record, "utf8")) }, record);
    return calls.objects(NpmCall.CALLS).map(t => new NpmCall(t.texts("values"), t.text("directory"), t.text("logs")));
  }
}
