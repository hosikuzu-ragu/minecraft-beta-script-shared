/**
 * 型定義と Signal 対応表を更新するためのスクリプト。
 * Script API 本体から使うものではない（開発 PC 上で手動実行する）。
 *
 * 元: scripts/core/EventManager/util-generate-types-n-signals.js
 *   - stable 版（spectating / Siege）と beta 版（utilities-v2）が存在した。
 *     本移植は beta 版を正とした。理由: dtsPath の組み立てが
 *     LOCALAPPDATA 環境変数ベースで、ユーザー名ハードコード（stable 版は
 *     "akihi" / "hskz" とコピーごとに異なる固定パス）より移植性が高いため。
 *   - 抽出ロジック（正規表現・対象クラス）は両版共通で、そのまま引き継いだ。
 *
 * JS 版からの変更点:
 *   1. 出力が TS 形式になった。
 *      types.js（JSDoc typedef）→ types.ts（interface + import type）
 *      signals.js → signals.ts（SignalMap<...> で型注釈付き）
 *   2. 読み取り元 d.ts のパスを引数で上書き可能にした（第1引数）。
 *      省略時は従来どおり %LOCALAPPDATA%\Microsoft\TypeScript\6.0\node_modules\
 *      @minecraft\server\index.d.ts を使う。
 *   3. 出力先ディレクトリを第2引数で指定可能にした（省略時はカレントディレクトリ、
 *      従来どおり）。shared では generated/<ライン>/ を指定する想定。
 *   4. signals.ts が EventRegistry.ts を相対 import する前提のパス
 *      （"../../EventRegistry.ts" = generated/<ライン>/ から見た位置）を埋め込んでいる。
 *      出力先の階層を変える場合はここも合わせること。
 *   5. シグナル名からイベント型名を機械的に導けない件に例外表を追加した
 *      （EVENT_TYPE_SPECIAL_CASES）。元の JS 版は末尾の "Signal" を落とすだけで、
 *      ShutdownBeforeEvent のような実在しない型名を生成してしまう。
 *      既存の types.js では Shutdown / Startup の2件だけ正しい名前
 *      （ShutdownEvent / StartupEvent）になっていたため、手修正されていたと
 *      みられる。その実績に合わせた。2026-12-03 の beta 再生成では
 *      ServerMessageAfterEventSignal → MessageReceiveAfterEvent を追加
 *      （シグナル側だけ改名され、イベント型は据え置きだったため）。
 *
 * 実行方法（例）: tsx 等の TS ランナーで本ファイルを実行する。
 * このファイル自体は移植時の検証対象外（@types/node 前提の開発 PC 用）。
 */
import * as fs from "node:fs";
import * as path from "node:path";

interface ExtractedEvent {
  name: string;
  signal: string;
  event: string;
}

const dtsPath =
  process.argv[2] ??
  path.join(
    process.env.LOCALAPPDATA ?? "",
    "Microsoft\\TypeScript\\6.0\\node_modules\\@minecraft\\server\\index.d.ts",
  );

const outDir = process.argv[3] ?? ".";

const text = fs.readFileSync(dtsPath, "utf8");

// シグナル名からイベント型名を機械的に導けない例外（変更点5を参照）。
const EVENT_TYPE_SPECIAL_CASES: Record<string, string> = {
  ShutdownBeforeEventSignal: "ShutdownEvent",
  StartupBeforeEventSignal: "StartupEvent",
  // 2.14.0-beta.1.27.0-preview.20 で確認: シグナルクラスだけ
  // ServerMessageAfterEventSignal に改名されたが、イベント型は
  // MessageReceiveAfterEvent のまま（subscribe の引数型で確認）。
  ServerMessageAfterEventSignal: "MessageReceiveAfterEvent",
};

function extractEvents(className: string): ExtractedEvent[] {
  const match = text.match(
    new RegExp(`export class ${className}\\s*{([\\s\\S]*?)^}`, "m"),
  );

  if (!match) {
    throw new Error(`${className} not found`);
  }

  return [...match[1].matchAll(/readonly\s+(\w+)\s*:\s*([^;]+);/g)].map(
    ([, name, signal]) => ({
      name,
      signal,
      event: EVENT_TYPE_SPECIAL_CASES[signal] ?? signal.replace(/Signal$/, ""),
    }),
  );
}

const eventGroups = {
  WorldBeforeEventMap: extractEvents("WorldBeforeEvents"),
  WorldAfterEventMap: extractEvents("WorldAfterEvents"),
  SystemBeforeEventMap: extractEvents("SystemBeforeEvents"),
  SystemAfterEventMap: extractEvents("SystemAfterEvents"),
};

// -------------------------
// 型生成
// -------------------------

const allEvents = [
  ...eventGroups.WorldBeforeEventMap,
  ...eventGroups.WorldAfterEventMap,
  ...eventGroups.SystemBeforeEventMap,
  ...eventGroups.SystemAfterEventMap,
];

const imports = [...new Set(allEvents.map((e) => e.event))]
  .map((e) => `  ${e},`)
  .join("\n");

function createInterface(name: string, events: ExtractedEvent[]): string {
  return `export interface ${name} {
${events.map((e) => `  ${e.name}: ${e.event};`).join("\n")}
}`;
}

const typesTs = `
// 【生成層】イベント名 → イベント型の対応表。手で編集しないこと。
import type {
${imports}
} from "@minecraft/server";

${createInterface("WorldBeforeEventMap", eventGroups.WorldBeforeEventMap)}

${createInterface("WorldAfterEventMap", eventGroups.WorldAfterEventMap)}

${createInterface("SystemBeforeEventMap", eventGroups.SystemBeforeEventMap)}

${createInterface("SystemAfterEventMap", eventGroups.SystemAfterEventMap)}
`;

fs.writeFileSync(path.join(outDir, "types.ts"), typesTs.trim() + "\n");

// -------------------------
// Signal生成
// -------------------------

function createSignals(
  name: string,
  mapName: string,
  pathExpr: string,
  events: ExtractedEvent[],
): string {
  return `export const ${name}: SignalMap<${mapName}> = {
${events.map((e) => `  ${e.name}: ${pathExpr}.${e.name},`).join("\n")}
};`;
}

const signalsTs = `
// 【生成層】イベント名 → 本物のシグナルの対応表。手で編集しないこと。
import { system, world } from "@minecraft/server";
import type { SignalMap } from "../../EventRegistry.ts";
import type {
  SystemAfterEventMap,
  SystemBeforeEventMap,
  WorldAfterEventMap,
  WorldBeforeEventMap,
} from "./types.ts";

${createSignals(
  "WorldBeforeEventSignals",
  "WorldBeforeEventMap",
  "world.beforeEvents",
  eventGroups.WorldBeforeEventMap,
)}

${createSignals(
  "WorldAfterEventSignals",
  "WorldAfterEventMap",
  "world.afterEvents",
  eventGroups.WorldAfterEventMap,
)}

${createSignals(
  "SystemBeforeEventSignals",
  "SystemBeforeEventMap",
  "system.beforeEvents",
  eventGroups.SystemBeforeEventMap,
)}

${createSignals(
  "SystemAfterEventSignals",
  "SystemAfterEventMap",
  "system.afterEvents",
  eventGroups.SystemAfterEventMap,
)}

export const EventSignals = {
  WorldBeforeEventSignals,
  WorldAfterEventSignals,
  SystemBeforeEventSignals,
  SystemAfterEventSignals,
};
`;

fs.writeFileSync(path.join(outDir, "signals.ts"), signalsTs.trim() + "\n");
