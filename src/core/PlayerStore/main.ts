// PlayerStore: プレイヤー退出時に自動クリーンアップされる状態ストア。
// WeakMap + Set を組み合わせ、O(1) 参照・列挙・0人時の即時スキップを両立する。
// 依存は @minecraft/server（stable API）のみ。

import { world } from "@minecraft/server";
import type { Player } from "@minecraft/server";

export interface PlayerStoreOptions<T> {
  /** プレイヤー退出時（store からの削除直後）に呼ばれる後処理 */
  onLeave?: (player: Player, value: T) => void;
  /** delete() / clear() で削除されたときに呼ばれる後処理 */
  onDelete?: (player: Player, value: T) => void;
}

const activeStores = new Set<PlayerStore<any>>();

world.beforeEvents.playerLeave.subscribe((ev) => {
  for (const store of activeStores) {
    store.handleLeave(ev.player);
  }
});

export class PlayerStore<T> {
  #map = new WeakMap<Player, T>();
  #players = new Set<Player>();
  #options: PlayerStoreOptions<T>;

  constructor(options: PlayerStoreOptions<T> = {}) {
    this.#options = options;
    activeStores.add(this);
  }

  get size(): number {
    return this.#players.size;
  }

  has(player: Player): boolean {
    return this.#players.has(player) && this.#map.has(player);
  }

  get(player: Player): T | undefined {
    return this.#map.get(player);
  }

  getOrCreate(player: Player, factory: () => T): T {
    const existing = this.#map.get(player);
    if (existing !== undefined) {
      this.#players.add(player);
      return existing;
    }
    const created = factory();
    this.#map.set(player, created);
    this.#players.add(player);
    return created;
  }

  set(player: Player, value: T): T {
    this.#map.set(player, value);
    this.#players.add(player);
    return value;
  }

  delete(player: Player): boolean {
    const existed = this.#players.delete(player);
    const value = this.#map.get(player);
    this.#map.delete(player);
    if (existed && value !== undefined && this.#options.onDelete) {
      try {
        this.#options.onDelete(player, value);
      } catch (err) {
        console.error("[PlayerStore] onDelete error:", err);
      }
    }
    return existed;
  }

  players(): Player[] {
    return [...this.#players];
  }

  entries(): Array<[Player, T]> {
    const result: Array<[Player, T]> = [];
    for (const player of this.#players) {
      const value = this.#map.get(player);
      if (value !== undefined) {
        result.push([player, value]);
      }
    }
    return result;
  }

  forEach(callback: (value: T, player: Player) => void): void {
    for (const [player, value] of this.entries()) {
      callback(value, player);
    }
  }

  clear(): void {
    const snapshot = this.entries();
    this.#players.clear();
    for (const [player, value] of snapshot) {
      this.#map.delete(player);
      if (this.#options.onDelete) {
        try {
          this.#options.onDelete(player, value);
        } catch (err) {
          console.error("[PlayerStore] onDelete error:", err);
        }
      }
    }
  }

  handleLeave(player: Player): void {
    const existed = this.#players.delete(player);
    const value = this.#map.get(player);
    this.#map.delete(player);
    if (existed && value !== undefined && this.#options.onLeave) {
      try {
        this.#options.onLeave(player, value);
      } catch (err) {
        console.error("[PlayerStore] onLeave error:", err);
      }
    }
  }
}

export function createPlayerStore<T>(
  options: PlayerStoreOptions<T> = {},
): PlayerStore<T> {
  return new PlayerStore<T>(options);
}
