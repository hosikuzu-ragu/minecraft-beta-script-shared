import { system } from "@minecraft/server";

const MAX_SAMPLES = 20;
const PAUSE_GAP_MS = 1500;
const HEALTHY_AVG_DELTA_MS = 1000 / 15;

const deltaTimes: number[] = [];
let lastTickAt: number | undefined;
let resetOnLastTick = false;

system.runInterval(() => {
  const now = Date.now();
  if (lastTickAt === undefined) {
    lastTickAt = now;
    return;
  }
  const delta = now - lastTickAt;
  lastTickAt = now;

  // 直前まで正常だった状態からの突発的な大空白は1回だけポーズ復帰とみなして窓をリセットする
  if (delta >= PAUSE_GAP_MS && !resetOnLastTick) {
    const avgDelta =
      deltaTimes.length > 0
        ? deltaTimes.reduce((a, b) => a + b, 0) / deltaTimes.length
        : 50;
    if (avgDelta <= HEALTHY_AVG_DELTA_MS) {
      deltaTimes.length = 0;
      resetOnLastTick = true;
      return;
    }
  }

  resetOnLastTick = false;
  if (deltaTimes.length >= MAX_SAMPLES) deltaTimes.shift();
  deltaTimes.push(delta);
});

/**
 * 現在のTPSを取得する
 */
export function getTPS(): number {
  if (deltaTimes.length === 0) return 20;
  const totalMs = deltaTimes.reduce((a, b) => a + b, 0);
  if (totalMs <= 0) return 20;
  return Math.min((deltaTimes.length * 1000) / totalMs, 20);
}
