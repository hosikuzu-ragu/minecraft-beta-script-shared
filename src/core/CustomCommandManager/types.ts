// CustomCommandManager で使う型定義。
// 元: hosikuzu-utilities-v2 の scripts/core/CustomCommandManager/types.js
// （JSDoc の typedef を TS の interface に変換したもの）。

import type {
  CommandPermissionLevel,
  CustomCommandOrigin,
  CustomCommandParamType,
  CustomCommandResult,
} from "@minecraft/server";

export interface CustomCommandDetails {
  name: string;
  description: string;
  permissionLevel: CommandPermissionLevel;
  cheatsRequired?: boolean;
}

export interface CustomCommandEnum {
  name: string;
  values: string[];
}

export type CustomCommandHandler = (
  origin: CustomCommandOrigin,
  // 元実装の設計どおり、引数の並びは any[] で受ける。
  ...args: any[]
) => CustomCommandResult | undefined;

export interface RawCustomCommandParameter {
  rawName: string;
  type: CustomCommandParamType;
}

export interface RawCustomCommandEnum {
  rawName: string;
  values: string[];
}

export interface BuiltCustomCommand {
  rawName: string;
  description: string;
  permissionLevel: CommandPermissionLevel;
  cheatsRequired: boolean;
  mandatoryParameters: ReadonlyArray<RawCustomCommandParameter>;
  optionalParameters: ReadonlyArray<RawCustomCommandParameter>;
  enums: ReadonlyArray<RawCustomCommandEnum>;
  handler: CustomCommandHandler;
}
