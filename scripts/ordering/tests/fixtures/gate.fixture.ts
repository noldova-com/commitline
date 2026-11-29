/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

export class Gate {
  public readonly promise: Promise<void>;
  private settle: (error: Error | null) => void = () => undefined;

  public constructor() {
    this.promise = new Promise<void>((resolve, reject) => {
      this.settle = error => Object.isNull(error) ? resolve() : reject(error);
    });
  }

  public open(): void {
    this.settle(null);
  }

  public fail(error: Error): void {
    this.settle(error);
  }
}
