/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IPageMessage } from "../../interfaces/i-page-message.ts";

export class FakePageMessage implements IPageMessage {
  private readonly kind: string;
  private readonly printed: string;

  public constructor(kind: string, printed: string) {
    this.kind = kind;
    this.printed = printed;
  }

  public type(): string {
    return this.kind;
  }

  public text(): string {
    return this.printed;
  }
}
