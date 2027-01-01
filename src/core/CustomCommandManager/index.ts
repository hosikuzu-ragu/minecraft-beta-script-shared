// CustomCommandManager (v2.0.0) の入口。
// 旧 WIP（v2manager.js）で目指していた Builder / Manager 分離を正式実装化済み。
//
// 使い方:
//   import {
//     CustomCommandBuilder,
//     CustomCommandManager,
//     setCustomCommandNameSpace,
//   } from "@hosikuzu/shared/core/CustomCommandManager";
//
//   const cmd = new CustomCommandBuilder()
//     .setName("example")
//     .setDescription("Example command")
//     .setPermissionLevel(CommandPermissionLevel.Any)
//     .handler(() => CustomCommandManager.success());
//
//   CustomCommandManager.register(cmd);
//
// ※ CustomCommandBuilder は定義の組み立て専用（.register() は持たない）。
//    登録は必ず CustomCommandManager.register(builder) / registerAll(...builders) を通す。
export * from "./config.ts";
export * from "./types.ts";
export { CustomCommandBuilder } from "./builder.ts";
export { CustomCommandManager } from "./manager.ts";
