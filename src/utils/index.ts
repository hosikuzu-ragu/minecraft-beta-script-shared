// 共通 utils の置き場。
// 各パックにコピーが散らばっているユーティリティをここへ集約していく。
// 集約の時に「どのパックの版が正か」を確認してから移植すること。
// ※ TPS (./TPS/index.ts) は import 時点で system.runInterval が回り始める
//    副作用があるため、ここでは re-export せずサブパス専用とする。
//    （切り戻し後: "@hosikuzu/shared/utils/TPS"）
export * from "./Logger/index.ts";
export * from "./Time/index.ts";
export * from "./Common/index.ts";
export * from "./Math/index.ts";
export * from "./DynamicPropertyBuilder/index.ts";
