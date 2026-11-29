/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import "@noldova/context.core";

import { Resources } from "../src/resources";

describe("Resources", () => {
  it("draws a released version after its prefix, and none before Commitline's first release", () => {
    expect([Resources.formatVersion("0.0.1"), Resources.formatVersion(String.empty)]).toEqual(["v0.0.1", null]);
  });

  it("titles a page with Noldova Commitline's name and its own, and the home page with Noldova Commitline's name and Docs", () => {
    expect([Resources.formatPageTitle("Undo"), Resources.formatPageTitle(Resources.siteTitle)]).toEqual(["Noldova Commitline — Undo", "Noldova Commitline — Docs"]);
  });
});
