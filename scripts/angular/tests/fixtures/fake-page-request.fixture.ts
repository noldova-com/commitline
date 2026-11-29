/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import type { IPageRequest } from "../../interfaces/i-page-request.ts";
import type { IRequestFailure } from "../../interfaces/i-request-failure.ts";
import { RequestFailure } from "./request-failure.fixture.ts";

export class FakePageRequest implements IPageRequest {
  private readonly address: string;
  private readonly errorText: string | null;

  public constructor(address: string, errorText: string | null = null) {
    this.address = address;
    this.errorText = errorText;
  }

  public url(): string {
    return this.address;
  }

  public failure(): IRequestFailure | null {
    return Object.isNull(this.errorText) ? null : new RequestFailure(this.errorText);
  }
}
