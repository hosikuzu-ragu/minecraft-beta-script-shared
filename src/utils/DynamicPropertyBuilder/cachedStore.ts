import { Player, World, world } from "@minecraft/server";
import {
  ChunkedJsonDynamicProperty,
  DynamicPropertyBuilder,
} from "./DynamicPropertyBuilder.ts";

const worldCacheInvalidators = new Set<() => void>();
const playerCacheInvalidators = new Set<(player: Player) => void>();

export function registerWorldCacheInvalidator(fn: () => void): void {
  worldCacheInvalidators.add(fn);
}

export function registerPlayerCacheInvalidator(fn: (player: Player) => void): void {
  playerCacheInvalidators.add(fn);
}

export function invalidateWorldDpCaches(): void {
  for (const invalidate of worldCacheInvalidators) {
    invalidate();
  }
}

export function invalidatePlayerDpCaches(player: Player): void {
  for (const invalidate of playerCacheInvalidators) {
    invalidate(player);
  }
}

export interface CachedJsonStoreOptions {
  chunked?: boolean;
}

export class CachedWorldJsonStore<T> {
  #chunkedProp?: ChunkedJsonDynamicProperty<typeof World, T>;
  #plainProp?: DynamicPropertyBuilder<typeof World, "string">;
  #sanitize: (raw: unknown) => T;
  #cached: T | null = null;

  constructor(
    identifier: string,
    sanitize: (raw: unknown) => T,
    options?: CachedJsonStoreOptions,
  ) {
    this.#sanitize = sanitize;
    if (options?.chunked) {
      this.#chunkedProp = new ChunkedJsonDynamicProperty<typeof World, T>(
        World,
        identifier,
      );
    } else {
      this.#plainProp = new DynamicPropertyBuilder(World, identifier, "string");
    }
    registerWorldCacheInvalidator(() => {
      this.invalidate();
    });
  }

  get(): T {
    if (this.#cached !== null) return this.#cached;
    let parsed: unknown;
    if (this.#chunkedProp) {
      parsed = this.#chunkedProp.getRaw(world);
    } else if (this.#plainProp) {
      const raw = this.#plainProp.get(world);
      if (raw) {
        try {
          parsed = JSON.parse(raw);
        } catch {
          parsed = undefined;
        }
      }
    }
    this.#cached = this.#sanitize(parsed);
    return this.#cached;
  }

  set(value: T): T {
    const normalized = this.#sanitize(value);
    this.#cached = normalized;
    if (this.#chunkedProp) {
      this.#chunkedProp.set(world, normalized);
    } else if (this.#plainProp) {
      this.#plainProp.set(world, JSON.stringify(normalized));
    }
    return normalized;
  }

  reset(): T {
    if (this.#chunkedProp) {
      this.#chunkedProp.delete(world);
    } else if (this.#plainProp) {
      this.#plainProp.delete(world);
    }
    this.#cached = this.#sanitize(undefined);
    return this.#cached;
  }

  invalidate(): void {
    this.#cached = null;
  }
}

export class CachedPlayerJsonStore<T> {
  #chunkedProp?: ChunkedJsonDynamicProperty<typeof Player, T>;
  #plainProp?: DynamicPropertyBuilder<typeof Player, "string">;
  #sanitize: (raw: unknown) => T;
  #cache = new WeakMap<Player, T>();

  constructor(
    identifier: string,
    sanitize: (raw: unknown) => T,
    options?: CachedJsonStoreOptions,
  ) {
    this.#sanitize = sanitize;
    if (options?.chunked) {
      this.#chunkedProp = new ChunkedJsonDynamicProperty<typeof Player, T>(
        Player,
        identifier,
      );
    } else {
      this.#plainProp = new DynamicPropertyBuilder(Player, identifier, "string");
    }
    registerPlayerCacheInvalidator((player) => {
      this.invalidate(player);
    });
  }

  get(player: Player): T {
    if (!player.isValid) return this.#sanitize(undefined);
    const cached = this.#cache.get(player);
    if (cached !== undefined) return cached;

    let parsed: unknown;
    if (this.#chunkedProp) {
      parsed = this.#chunkedProp.getRaw(player);
    } else if (this.#plainProp) {
      const raw = this.#plainProp.get(player);
      if (raw) {
        try {
          parsed = JSON.parse(raw);
        } catch {
          parsed = undefined;
        }
      }
    }
    const value = this.#sanitize(parsed);
    this.#cache.set(player, value);
    return value;
  }

  set(player: Player, value: T): T {
    const normalized = this.#sanitize(value);
    if (!player.isValid) return normalized;
    this.#cache.set(player, normalized);
    if (this.#chunkedProp) {
      this.#chunkedProp.set(player, normalized);
    } else if (this.#plainProp) {
      this.#plainProp.set(player, JSON.stringify(normalized));
    }
    return normalized;
  }

  reset(player: Player): T {
    this.#cache.delete(player);
    if (player.isValid) {
      if (this.#chunkedProp) {
        this.#chunkedProp.delete(player);
      } else if (this.#plainProp) {
        this.#plainProp.delete(player);
      }
    }
    return this.#sanitize(undefined);
  }

  invalidate(player: Player): void {
    this.#cache.delete(player);
  }
}
