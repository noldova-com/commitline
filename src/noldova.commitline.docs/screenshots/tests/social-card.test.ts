/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { SocialCard } from "../social-card.ts";
import { SocialCardParts } from "../social-card-parts.ts";

const PARTS: SocialCardParts = new SocialCardParts("data:image/svg+xml;base64,R0xZUEg=", ["file:///kit/fonts.css", "file:///kit/theme.css"], "data:image/png;base64,V0lORE9X", "data:image/svg+xml;base64,V09SRE1BUks=");

describe("SocialCard", () => {
  it("draws the brand's glyph and wordmark, named Commitline, and the app's window, from the parts it's given", () => {
    const html = SocialCard.html(PARTS);

    assert.match(html, /<img class="glyph" alt="" src="data:image\/svg\+xml;base64,R0xZUEg=">/u);
    assert.match(html, /<img class="wordmark" alt="Commitline" src="data:image\/svg\+xml;base64,V09SRE1BUks=">/u);
    assert.match(html, /<img class="window" alt="" src="data:image\/png;base64,V0lORE9X">/u);
  });

  it("links the kit's fonts and theme, in their order, so the words are set in Noldova Sans and Mono in the kit's colours", () => {
    const html = SocialCard.html(PARTS);

    assert.match(html, /<link rel="stylesheet" href="file:\/\/\/kit\/fonts\.css"><link rel="stylesheet" href="file:\/\/\/kit\/theme\.css">/u);
    assert.match(html, /font-family: "Noldova Sans"/u);
    assert.match(html, /font-family: "Noldova Mono"/u);
  });

  it("takes its background from the kit's window colour, as the docs' pages do, rather than a colour of its own", () => {
    assert.match(SocialCard.html(PARTS), /body \{[^}]*background: var\(--nol-window\);/u);
  });

  it("says Marketing's words, with \"and back.\" in the accent on a line of its own", () => {
    const html = SocialCard.html(PARTS);

    assert.match(html, /<p class="docs">DOCS<\/p>/u);
    assert.match(html, /<h1>From install to your<br>first commit,<br><span>and back\.<\/span><\/h1>/u);
    assert.match(html, /h1 span \{ color: var\(--nol-accent\); \}/u);
    assert.match(html, /<p class="platforms">For Windows, macOS and Linux\.<\/p>/u);
    assert.match(html, /<p class="address">commitline\.noldova\.dev<\/p>/u);
  });

  it("is 1200 by 630, drawn at twice that, so the card is the 2400 by 1260 the docs check asks for", () => {
    assert.equal(SocialCard.WIDTH * SocialCard.SCALE, 2400);
    assert.equal(SocialCard.HEIGHT * SocialCard.SCALE, 1260);
    assert.match(SocialCard.html(PARTS), /body \{ margin: 0; width: 1200px; height: 630px;/u);
  });
});
