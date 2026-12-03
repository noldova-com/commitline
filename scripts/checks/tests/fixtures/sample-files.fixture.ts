/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class SampleFiles {
  public static without(files: Readonly<Record<string, string>>, isLeftOut: (file: string) => boolean): Record<string, string> {
    return Object.fromEntries(Object.entries(files).filter(([t]) => !isLeftOut(t)));
  }
}
