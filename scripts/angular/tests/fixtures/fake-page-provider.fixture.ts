/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import type { IPageProvider } from "../../interfaces/i-page-provider.ts";
import type { IWatchedPage } from "../../interfaces/i-watched-page.ts";

export class FakePageProvider implements IPageProvider {
  public pages?: Map<string, IWatchedPage>;

  public constructor(pages?: Map<string, IWatchedPage>) {
    if (!Object.isUndefined(pages))
      this.pages = pages;
  }
}
