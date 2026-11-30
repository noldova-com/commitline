/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { isPlatformBrowser } from "@angular/common";
import { DOCUMENT, Injectable, PLATFORM_ID, inject } from "@angular/core";

import "@noldova/context.core";

import { Resources } from "../../resources";

@Injectable({ providedIn: "root" })
export class VisitCounter {
  private readonly document: Document = inject(DOCUMENT);
  private readonly isBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));

  public start(): void {
    if (!this.isBrowser || this.document.location.hostname !== Resources.visitCountHost
      || !Object.isNullOrUndefined(this.document.head.querySelector(Resources.beaconSelector)))
      return;
    const script = this.document.createElement(Resources.scriptTag);
    script.defer = true;
    script.src = Resources.beaconSource;
    script.setAttribute(Resources.beaconAttribute, JSON.stringify({ token: Resources.beaconToken }));
    this.document.head.append(script);
  }
}
