/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import type { ISessionBrowser } from "../../interfaces/i-session-browser.ts";
import type { ISessionProject } from "../../interfaces/i-session-project.ts";

export class SessionProject implements ISessionProject {
  public readonly browser?: ISessionBrowser;

  public constructor(browser?: ISessionBrowser) {
    if (!Object.isUndefined(browser))
      this.browser = browser;
  }
}
