/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import type { SampleFolders } from "../../../checks/tests/fixtures/sample-folders.fixture.ts";
import { DocsPageGenerator } from "../../docs-page-generator.ts";

export class DocsRoot {
  private static readonly PAGES: string = "src/noldova.commitline.docs/src/pages";

  public readonly path: string;

  private constructor(root: string) {
    this.path = root;
  }

  public static createIn(folders: SampleFolders, changelog: string, pages: Readonly<Record<string, string>> = {}): DocsRoot {
    return new DocsRoot(folders.createWith({
      [`${DocsRoot.PAGES}/changelog.md`]: "# Changelog\n\nWhat each version brings.\n",
      [`${DocsRoot.PAGES}/install.md`]: "# Install\n\nRun it.\n",
      ...Object.fromEntries(Object.entries(pages).map(([name, text]) => [`${DocsRoot.PAGES}/${name}.md`, text])),
      "CHANGELOG.md": changelog
    }));
  }

  public generated(file: string): string {
    return readFileSync(path.join(this.path, DocsPageGenerator.GENERATED_FOLDER, file), "utf8");
  }
}
