// CustomCommandManager で使う型定義。
// 元: hosikuzu-utilities-v2 の scripts/core/CustomCommandManager/types.js
// （JSDoc の typedef を TS の interface に変換したもの）。

import type { CommandPermissionLevel } from "@minecraft/server";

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
