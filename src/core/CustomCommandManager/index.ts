// CustomCommandManager の入口。
// パック側はここから import する:
//   import { CustomCommandBuilder, setCustomCommandNameSpace } from "@hosikuzu/shared/core/CustomCommandManager";
//
// 現行の正式実装は main.ts の CustomCommandBuilder。
// manager.ts の CustomCommandManager と、その相方の Builder は WIP（未完成）。
// 混同しないよう、WIP 側の Builder は CustomCommandBuilderV2 の名前で出す。
export * from "./config.ts";
export * from "./types.ts";
export { CustomCommandBuilder } from "./main.ts";
export type { CustomCommandHandler } from "./main.ts";
export { CustomCommandManager } from "./manager.ts";
export { CustomCommandBuilder as CustomCommandBuilderV2 } from "./manager.ts";
