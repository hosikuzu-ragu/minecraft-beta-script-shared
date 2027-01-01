// CustomCommandBuilder (v2.0.0)
// コマンド定義を組み立てる純粋なビルダー。
// 旧 v2manager.js の構想（.register() 書き忘れ防止・責務分離）を正式実装化。
// startup 購読や登録処理は持たず、登録は CustomCommandManager.register(builder) が担う。

import { CustomCommandParamType, CustomCommandStatus } from "@minecraft/server";
import type {
  CommandPermissionLevel,
  CustomCommandResult,
} from "@minecraft/server";
import { CustomCommandConfig } from "./config.ts";
import type {
  BuiltCustomCommand,
  CustomCommandDetails,
  CustomCommandHandler,
  RawCustomCommandEnum,
  RawCustomCommandParameter,
} from "./types.ts";

export class CustomCommandBuilder {
  static success(message?: string): CustomCommandResult {
    return { message, status: CustomCommandStatus.Success };
  }

  static failure(message?: string): CustomCommandResult {
    return { message, status: CustomCommandStatus.Failure };
  }

  #name: string | undefined;
  #description: string | undefined;
  #permissionLevel: CommandPermissionLevel | undefined;
  #cheatsRequired: boolean;
  #mandatoryParameters: RawCustomCommandParameter[];
  #optionalParameters: RawCustomCommandParameter[];
  #enums: RawCustomCommandEnum[];
  #handler: CustomCommandHandler | null;

  constructor() {
    this.#name = undefined;
    this.#description = undefined;
    this.#permissionLevel = undefined;
    this.#cheatsRequired = CustomCommandConfig.defaultSettings.cheatsRequired;
    this.#mandatoryParameters = [];
    this.#optionalParameters = [];
    this.#enums = [];
    this.#handler = null;
  }

  #addParameter(
    parameter: RawCustomCommandParameter,
    isOptional: boolean,
  ): void {
    if (isOptional) {
      this.#optionalParameters.push(parameter);
      return;
    }
    if (this.#optionalParameters.length > 0) {
      throw new Error(
        "You cannot add a mandatory parameter after adding an optional parameter.",
      );
    }
    this.#mandatoryParameters.push(parameter);
  }

  #createAndAddParameter(
    name: string,
    type: CustomCommandParamType,
    isOptional: boolean,
  ): void {
    this.#addParameter({ rawName: name, type }, isOptional);
  }

  /** @deprecated setName / setDescription / setPermissionLevel を使用すること */
  details(customCommandDetails: CustomCommandDetails): this {
    this.#name = customCommandDetails.name;
    this.#description = customCommandDetails.description;
    this.#permissionLevel = customCommandDetails.permissionLevel;
    if (customCommandDetails.cheatsRequired !== undefined) {
      this.#cheatsRequired = customCommandDetails.cheatsRequired;
    }
    return this;
  }

  setName(name: string): this {
    this.#name = name;
    return this;
  }

  setDescription(contents: string): this {
    this.#description = contents;
    return this;
  }

  setPermissionLevel(permissionLevel: CommandPermissionLevel): this {
    this.#permissionLevel = permissionLevel;
    return this;
  }

  setCheatsRequired(cheatsRequired: boolean): this {
    this.#cheatsRequired = cheatsRequired;
    return this;
  }

  // ------parameters------

  blockType(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.BlockType,
      isOptional,
    );
    return this;
  }

  boolean(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.Boolean,
      isOptional,
    );
    return this;
  }

  entitySelector(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.EntitySelector,
      isOptional,
    );
    return this;
  }

  entityType(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.EntityType,
      isOptional,
    );
    return this;
  }

  enum(name: string, values: string[], isOptional = false): this {
    this.#addParameter(
      { rawName: name, type: CustomCommandParamType.Enum },
      isOptional,
    );
    this.#enums.push({ rawName: name, values: [...values] });
    return this;
  }

  float(name: string, isOptional = false): this {
    this.#createAndAddParameter(name, CustomCommandParamType.Float, isOptional);
    return this;
  }

  integer(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.Integer,
      isOptional,
    );
    return this;
  }

  itemType(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.ItemType,
      isOptional,
    );
    return this;
  }

  /** @deprecated itemType() を使用すること */
  itemtype(name: string, isOptional = false): this {
    return this.itemType(name, isOptional);
  }

  location(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.Location,
      isOptional,
    );
    return this;
  }

  playerSelector(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.PlayerSelector,
      isOptional,
    );
    return this;
  }

  string(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.String,
      isOptional,
    );
    return this;
  }

  // ------handler------

  handler(handler: CustomCommandHandler): this {
    this.#handler = handler;
    return this;
  }

  // ------build------

  build(): BuiltCustomCommand {
    if (
      this.#name === undefined ||
      this.#name.trim().length === 0 ||
      this.#description === undefined ||
      this.#permissionLevel === undefined
    ) {
      throw new Error(
        "[CustomCommandBuilder] The parameters name, description, or permissionLevel is missing.\n" +
          `name:${this.#name}, description:${this.#description}, permissionLevel:${this.#permissionLevel}`,
      );
    }
    if (!this.#handler) {
      throw new Error(
        `[CustomCommandBuilder] The handler is undefined for command "${this.#name}".`,
      );
    }

    return Object.freeze({
      rawName: this.#name,
      description: this.#description,
      permissionLevel: this.#permissionLevel,
      cheatsRequired: this.#cheatsRequired,
      mandatoryParameters: this.#mandatoryParameters.map((p) => ({ ...p })),
      optionalParameters: this.#optionalParameters.map((p) => ({ ...p })),
      enums: this.#enums.map((e) => ({ rawName: e.rawName, values: [...e.values] })),
      handler: this.#handler,
    });
  }
}
