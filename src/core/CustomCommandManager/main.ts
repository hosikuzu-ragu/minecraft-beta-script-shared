// CustomCommandBuilder（現行の正式実装）
// this is CustomCommandBuilder For minecraft bedrock scriptAPI
// v 1.2.0
// last modified 20261115
//
// 元: hosikuzu-utilities-v2 の scripts/core/CustomCommandManager/main.js。
// pack 側で実際に import されているのはこちら。
// 名前空間は config.ts 経由で pack 側が渡す（globalConfig 非依存）。

import {
  CustomCommandParamType,
  CustomCommandStatus,
  system,
} from "@minecraft/server";
import type {
  CommandPermissionLevel,
  CustomCommandOrigin,
  CustomCommandParameter,
  CustomCommandResult,
  StartupEvent,
} from "@minecraft/server";
import { CustomCommandConfig } from "./config.ts";
import type { CustomCommandDetails, CustomCommandEnum } from "./types.ts";

const config = CustomCommandConfig;

/** コマンドのハンドラ（元の JSDoc の関数型をそのまま型にしたもの） */
export type CustomCommandHandler = (
  origin: CustomCommandOrigin,
  // 元実装の設計どおり、引数の並びは any[] で受ける。
  ...args: any[]
) => CustomCommandResult | undefined;

const CustomCommandLoaders: ((ev: StartupEvent) => void)[] = [];

system.beforeEvents.startup.subscribe((ev) => {
  for (const loader of CustomCommandLoaders) {
    loader(ev);
  }
});

export class CustomCommandBuilder {
  static success(message?: string): CustomCommandResult {
    return { message: message, status: CustomCommandStatus.Success };
  }

  static failure(message?: string): CustomCommandResult {
    return { message: message, status: CustomCommandStatus.Failure };
  }

  name: string | undefined;
  description: string | undefined;
  permissionLevel: CommandPermissionLevel | undefined;
  cheatsRequired: boolean;

  #mandatoryParameters: CustomCommandParameter[];
  #optionalParameters: CustomCommandParameter[];
  #CCenums: CustomCommandEnum[];
  #handler: CustomCommandHandler | null;

  constructor() {
    this.name = undefined;
    this.description = undefined;
    this.permissionLevel = undefined;
    this.cheatsRequired = config.defaultSettings.cheatsRequired;
    this.#mandatoryParameters = [];
    this.#optionalParameters = [];
    this.#CCenums = [];
    this.#handler = null;
  }

  /**
   * Prepends the namespace to a given name and converts it to lower case.
   */
  #getNamespacedName(name: string): string {
    return `${config.NAME_SPACE}:${name.toLowerCase()}`;
  }

  /**
   * Adds a command parameter, ensuring that mandatory parameters are not added after optional ones.
   */
  #addParameter(
    customCommandParameter: CustomCommandParameter,
    isOptional: boolean,
  ): void {
    if (isOptional) {
      this.#optionalParameters.push(customCommandParameter);
      return;
    }
    if (this.#optionalParameters.length > 0) {
      throw new Error(
        "You cannot add a mandatory parameter after adding an optional parameter.",
      );
    }
    this.#mandatoryParameters.push(customCommandParameter);
  }

  /**
   * Creates a parameter object and adds it to the command.
   */
  #createAndAddParameter(
    name: string,
    type: CustomCommandParamType,
    isOptional: boolean,
  ): void {
    this.#addParameter(
      {
        name: this.#getNamespacedName(name),
        type: type,
      },
      isOptional,
    );
  }

  /** @deprecated */
  details(customCommandDetails: CustomCommandDetails): this {
    this.name = this.#getNamespacedName(customCommandDetails.name);
    this.description = customCommandDetails.description;
    this.permissionLevel = customCommandDetails.permissionLevel;
    if (customCommandDetails.cheatsRequired !== undefined)
      this.cheatsRequired = customCommandDetails.cheatsRequired;
    return this;
  }

  setName(name: string): this {
    this.name = this.#getNamespacedName(name);
    return this;
  }

  setDescription(contents: string): this {
    this.description = contents;
    return this;
  }

  setPermissionLevel(permissionLevel: CommandPermissionLevel): this {
    this.permissionLevel = permissionLevel;
    return this;
  }

  setCheatsRequired(cheatsRequired: boolean): void {
    this.cheatsRequired = cheatsRequired;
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
    const namespacedName = this.#getNamespacedName(name);
    this.#addParameter(
      {
        name: namespacedName,
        type: CustomCommandParamType.Enum,
      },
      isOptional,
    );

    this.#CCenums.push({
      name: namespacedName,
      values: values,
    });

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

  itemtype(name: string, isOptional = false): this {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.ItemType,
      isOptional,
    );
    return this;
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

  register(): void {
    const loader = (ev: StartupEvent) => {
      const customCommandRegistry = ev.customCommandRegistry;
      for (const CCenum of this.#CCenums) {
        customCommandRegistry.registerEnum(CCenum.name, CCenum.values);
      }
      if (
        this.name !== undefined &&
        this.description !== undefined &&
        this.permissionLevel !== undefined
      ) {
        const customCommand = {
          name: this.name,
          description: this.description,
          permissionLevel: this.permissionLevel,
          cheatsRequired: this.cheatsRequired,
          mandatoryParameters: this.#mandatoryParameters,
          optionalParameters: this.#optionalParameters,
        };
        if (this.#handler) {
          customCommandRegistry.registerCommand(customCommand, this.#handler);
        } else {
          throw new Error("The handler is undefined.");
        }
      } else {
        throw new Error(
          "The parameters name, description, or permissionLevel is missing.\n" +
            `name:${this.name}, description:${this.description}, permissionLevel:${this.permissionLevel}`,
        );
      }
    };
    CustomCommandLoaders.push(loader);
  }
}
