/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class VisitCounterResources {
  public static readonly productionHost: string = "commitline.noldova.dev";
  public static readonly beaconSource: string = "https://static.cloudflareinsights.com/beacon.min.js";
  public static readonly beaconToken: string = "8197d00de7d447748b1533668df7cecc";
  public static readonly beaconAttribute: string = "data-cf-beacon";
  public static readonly scriptTag: "script" = "script";
  public static readonly beaconSelector: string = `script[src="${VisitCounterResources.beaconSource}"]`;
}
