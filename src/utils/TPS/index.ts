// TPS 計測ユーティリティの入口。
// ※ import した時点で system.runInterval が回り始める副作用があるため、
//    shared/utils/index.ts からは re-export しない（サブパス専用）。
export * from "./getTPS.ts";
