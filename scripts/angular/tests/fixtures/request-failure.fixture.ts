/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IRequestFailure } from "../../interfaces/i-request-failure.ts";

export class RequestFailure implements IRequestFailure {
  public readonly errorText: string;

  public constructor(errorText: string) {
    this.errorText = errorText;
  }
}
