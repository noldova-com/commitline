/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IParseDiagnostic } from "../../interfaces/i-parse-diagnostic.ts";

export class ParseDiagnostic implements IParseDiagnostic {
  public readonly severity: string;
  public readonly message: string;

  public constructor(severity: string, message: string) {
    this.severity = severity;
    this.message = message;
  }
}
