/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

export class ExamplePerson {
  public static readonly AVERY: ExamplePerson = new ExamplePerson("Avery Fern", "user-1@host-1.example");
  public static readonly ROBIN: ExamplePerson = new ExamplePerson("Robin Moss", "user-1@host-2.example");
  public static readonly SKY: ExamplePerson = new ExamplePerson("Sky Birch", "user-1@host-3.example");
  public static readonly QUINN: ExamplePerson = new ExamplePerson("Quinn Reed", "user-2@host-4.example");

  public readonly name: string;
  public readonly email: string;

  public constructor(name: string, email: string) {
    this.name = name;
    this.email = email;
  }
}
