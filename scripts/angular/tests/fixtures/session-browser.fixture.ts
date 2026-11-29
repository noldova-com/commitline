/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import type { IPageProvider } from "../../interfaces/i-page-provider.ts";
import type { ISessionBrowser } from "../../interfaces/i-session-browser.ts";

export class SessionBrowser implements ISessionBrowser {
  public readonly provider?: IPageProvider;

  public constructor(provider?: IPageProvider) {
    if (!Object.isUndefined(provider))
      this.provider = provider;
  }
}
