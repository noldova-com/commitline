/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { IWindowPart } from "@noldova/desktop.window";
import { windowPart as moduleWindowPart } from "@noldova/commitline/window";

import { windowPart } from "../../src/api/index";
import { CommitlineWindowPart } from "../../src/app/commitline-window-part";

describe("the window part's API", () => {
  it("exports Commitline's window part as windowPart", () => {
    const part: IWindowPart = windowPart;

    expect(part).toBeInstanceOf(CommitlineWindowPart);
    expect(part.moduleId).toBe("commitline");
  });

  it("is the window part the module package's window entry exports", () => {
    expect(moduleWindowPart).toBe(windowPart);
  });
});
