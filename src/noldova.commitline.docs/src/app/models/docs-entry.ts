/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { DocsGroup } from "../enums/docs-group";
import { DocsPage } from "./docs-page";
import { DocsPageText } from "./docs-page-text";

export class DocsEntry {
  public readonly title: string;
  public readonly path: string;
  public readonly group: DocsGroup;
  public readonly file: string;

  public constructor(title: string, path: string, group: DocsGroup, file: string = path) {
    this.title = title;
    this.path = path;
    this.group = group;
    this.file = file;
  }

  public get link(): string {
    return `/${this.path}`;
  }

  public get isWritten(): boolean {
    return DocsPageText.has(this.file);
  }

  public page(): DocsPage {
    return new DocsPage(this.title, this.path, this.group, this.file, DocsPageText.of(this.file));
  }
}
