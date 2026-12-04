// CustomCommandManager（WIP・未完成）
// this is CustomCommandManager for Minecraft Bedrock ScriptAPI
// v 1.0.0
// last modified 2026 1121
//
// 元: hosikuzu-utilities-v2 の scripts/core/CustomCommandManager/v2manager.js。
//
// これは作りかけの実装であり、完成品ではない。
// 設計意図: Builder（main.ts）の fluent な書き方だと最後の.register() を
// 書き忘れる事故が起きるため、CustomCommandManager.register(builder) の
// 一発呼び出しで登録まで完結する形にして防ぐこと。
// 現行の正式実装は main.ts の CustomCommandBuilder であり、pack 側で
// import されているのもそちら。こちらは完成するまで使わないこと。
//
//
// このファイルの CustomCommandBuilder はフィールドが _name 等の
// アンダースコア付きだが、details() / setName() 等のセッターは
// アンダースコア無しの this.name 等へ書き込む（原典のバグ）。
// Manager 側は _name 等を読むため、セッターで設定した値は登録に反映されない。
// 「ロジックは変えない」原則でそのまま移植してある。完成させる時はここから直す。

import {
CustomCommandParamType,
CustomCommandStatus,
system,
} from "@minecraft/server";
import type {
CommandPermissionLevel,
CustomCommandParameter,
CustomCommandResult,
StartupEvent,
} from "@minecraft/server";
import { CustomCommandConfig} from "./config.ts";
import type { CustomCommandDetails, CustomCommandEnum} from "./types.ts";
import type { CustomCommandHandler} from "./main.ts";

const config = CustomCommandConfig;

const CustomCommandLoaders: ((ev: StartupEvent) => void)[] = [];

system.beforeEvents.startup.subscribe((ev) => {
for (const loader of CustomCommandLoaders) {
loader(ev);
}
});

export class CustomCommandManager {
static register(customCommand: CustomCommandBuilder): void {
const loader = (ev: StartupEvent) => {
const customCommandRegistry = ev.customCommandRegistry;
for (const CCenum of customCommand._CCenums) {
customCommandRegistry.registerEnum(CCenum.name, CCenum.values);
}
if (
customCommand._name!== undefined &&
customCommand._description!== undefined &&
customCommand._permissionLevel!== undefined
) {
const customCommandData = {
name: customCommand._name,
description: customCommand._description,
permissionLevel: customCommand._permissionLevel,
cheatsRequired: customCommand._cheatsRequired,
mandatoryParameters: customCommand._mandatoryParameters,
optionalParameters: customCommand._optionalParameters,
};
if (customCommand._handler) {
customCommandRegistry.registerCommand(
customCommandData,
customCommand._handler,
);
} else {
throw new Error("The handler is undefined.");
}
} else {
throw new Error(
"The parameters name, description, or permissionLevel is missing.\n" +
`name:${customCommand._name}, description:${customCommand._description}, permissionLevel:${customCommand._permissionLevel}`,
);
}
};
CustomCommandLoaders.push(loader);
}
}

export class CustomCommandBuilder {
static success(message?: string): CustomCommandResult {
return { message: message, status: CustomCommandStatus.Success};
}

static failure(message?: string): CustomCommandResult {
return { message: message, status: CustomCommandStatus.Failure};
}

_name: string | undefined;
_description: string | undefined;
_permissionLevel: CommandPermissionLevel | undefined;
_cheatsRequired: boolean;

// 以下のアンダースコア無しフィールドは、原典で details() / setName() 等の
// セッターが書き込む先（クラス宣言には無く、代入で生えていたもの）。
// 原典の挙動をそのまま再現するために宣言だけ置く。Manager はこちらを読まない。
name: string | undefined;
description: string | undefined;
permissionLevel: CommandPermissionLevel | undefined;
cheatsRequired: boolean | undefined;

_mandatoryParameters: CustomCommandParameter[];
_optionalParameters: CustomCommandParameter[];
_CCenums: CustomCommandEnum[];
_handler: CustomCommandHandler | null;

constructor() {
this._name = undefined;
this._description = undefined;
this._permissionLevel = undefined;
this._cheatsRequired = config.defaultSettings.cheatsRequired;
this._mandatoryParameters = [];
this._optionalParameters = [];
this._CCenums = [];
this._handler = null;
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
this._optionalParameters.push(customCommandParameter);
return;
}
if (this._optionalParameters.length > 0) {
throw new Error(
"You cannot add a mandatory parameter after adding an optional parameter.",
);
}
this._mandatoryParameters.push(customCommandParameter);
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
if (customCommandDetails.cheatsRequired!== undefined)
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

this._CCenums.push({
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
this._handler = handler;
return this;
}
}
