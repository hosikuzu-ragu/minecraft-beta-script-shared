// CooldownManager / PlayerCooldown: 軽量クールダウン管理。
// 依存は @minecraft/server（stable API）と PlayerStore のみ。

import type { Player } from "@minecraft/server";
import { createPlayerStore } from "../PlayerStore/index.ts";

export class CooldownManager {
  #expiresAt = new Map<string, number>();

  isReady(key = "default", now = Date.now()): boolean {
    const expires = this.#expiresAt.get(key);
    if (expires === undefined) return true;
    if (now >= expires) {
      this.#expiresAt.delete(key);
      return true;
    }
    return false;
  }

  getRemainingMs(key = "default", now = Date.now()): number {
    const expires = this.#expiresAt.get(key);
    if (expires === undefined) return 0;
    const remaining = expires - now;
    if (remaining <= 0) {
      this.#expiresAt.delete(key);
      return 0;
    }
    return remaining;
  }

  trigger(key: string, durationMs: number, now = Date.now()): void {
    const safeDuration = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
    if (safeDuration === 0) {
      this.#expiresAt.delete(key);
      return;
    }
    this.#expiresAt.set(key, now + safeDuration);
  }

  consume(key: string, durationMs: number, now = Date.now()): boolean {
    if (!this.isReady(key, now)) return false;
    this.trigger(key, durationMs, now);
    return true;
  }

  reset(key: string): void {
    this.#expiresAt.delete(key);
  }

  clear(): void {
    this.#expiresAt.clear();
  }
}

export class PlayerCooldown {
  #store = createPlayerStore<Map<string, number>>();

  isReady(player: Player, key = "default", now = Date.now()): boolean {
    const map = this.#store.get(player);
    if (!map) return true;
    const expires = map.get(key);
    if (expires === undefined) return true;
    if (now >= expires) {
      map.delete(key);
      if (map.size === 0) this.#store.delete(player);
      return true;
    }
    return false;
  }

  getRemainingMs(player: Player, key = "default", now = Date.now()): number {
    const map = this.#store.get(player);
    if (!map) return 0;
    const expires = map.get(key);
    if (expires === undefined) return 0;
    const remaining = expires - now;
    if (remaining <= 0) {
      map.delete(key);
      if (map.size === 0) this.#store.delete(player);
      return 0;
    }
    return remaining;
  }

  trigger(
    player: Player,
    durationMs: number,
    key = "default",
    now = Date.now(),
  ): void {
    const safeDuration = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
    if (safeDuration === 0) {
      this.reset(player, key);
      return;
    }
    const map = this.#store.getOrCreate(player, () => new Map<string, number>());
    map.set(key, now + safeDuration);
  }

  consume(
    player: Player,
    durationMs: number,
    key = "default",
    now = Date.now(),
  ): boolean {
    if (!this.isReady(player, key, now)) return false;
    this.trigger(player, durationMs, key, now);
    return true;
  }

  reset(player: Player, key?: string): void {
    if (key === undefined) {
      this.#store.delete(player);
      return;
    }
    const map = this.#store.get(player);
    if (!map) return;
    map.delete(key);
    if (map.size === 0) {
      this.#store.delete(player);
    }
  }

  clear(): void {
    this.#store.clear();
  }
}
