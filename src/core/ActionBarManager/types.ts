import type { Player } from "@minecraft/server";

export interface ActionBarProvider {
  id: string;
  /** 大きいほど優先度が高い（上位に表示される） */
  priority: number;
  /** true のとき、最優先なら他チャンネルを隠して単独表示する */
  exclusive?: boolean;
  /** 空文字または undefined を返すとこのチャンネルは非表示 */
  getText: (player: Player) => string | undefined;
}

export interface ActionBarMessageOptions {
  id: string;
  text: string;
  priority: number;
  durationTicks: number;
  exclusive?: boolean;
}

/**
 * 合成済みアクションバーの出力先。
 * 将来的に scriptevent 経由の外部アドオン調停役へ差し替える際も setSink() で対応可能。
 */
export type ActionBarSink = (player: Player, text: string) => void;
