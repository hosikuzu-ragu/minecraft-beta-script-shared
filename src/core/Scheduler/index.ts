// Scheduler の入口。
// パック側はここから import する:
//   import { TaskScheduler } from "@hosikuzu/shared/core/Scheduler";
// ※ import した時点で system.runInterval が回り始める（元の設計どおり）。
export * from "./main.ts";
