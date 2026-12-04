/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class SocialCardParts {
  public readonly glyph: string;
  public readonly styles: readonly string[];
  public readonly window: string;
  public readonly wordmark: string;

  public constructor(glyph: string, styles: readonly string[], window: string, wordmark: string) {
    this.glyph = glyph;
    this.styles = styles;
    this.window = window;
    this.wordmark = wordmark;
  }
}
