import { Entity, Player, World } from "@minecraft/server";
import {
  ChunkedJsonDynamicProperty,
  ChunkedStringDynamicProperty,
  DynamicPropertyBuilder,
  type ValueTypeMap,
} from "./DynamicPropertyBuilder.ts";

/**
 * 1. Player専用のビルダー（第1型引数を typeof Player に固定）
 */
export class PlayerDynamicProperty<
  ValueKeyT extends keyof ValueTypeMap,
> extends DynamicPropertyBuilder<typeof Player, ValueKeyT> {
  constructor(identifier: string, valueType: ValueKeyT) {
    super(Player, identifier, valueType);
  }
}

/**
 * 2. World専用のビルダー（第1型引数を typeof World に固定）
 */
export class WorldDynamicProperty<
  ValueKeyT extends keyof ValueTypeMap,
> extends DynamicPropertyBuilder<typeof World, ValueKeyT> {
  constructor(identifier: string, valueType: ValueKeyT) {
    super(World, identifier, valueType);
  }
}

/**
 * 3. Entity専用のビルダー（第1型引数を typeof Entity に固定）
 */
export class EntityDynamicProperty<
  ValueKeyT extends keyof ValueTypeMap,
> extends DynamicPropertyBuilder<typeof Entity, ValueKeyT> {
  constructor(identifier: string, valueType: ValueKeyT) {
    super(Entity, identifier, valueType);
  }
}

/**
 * 4. Player専用のチャンク分割文字列プロパティ
 */
export class PlayerChunkedStringProperty extends ChunkedStringDynamicProperty<
  typeof Player
> {
  constructor(identifier: string) {
    super(Player, identifier);
  }
}

/**
 * 5. World専用のチャンク分割文字列プロパティ
 */
export class WorldChunkedStringProperty extends ChunkedStringDynamicProperty<
  typeof World
> {
  constructor(identifier: string) {
    super(World, identifier);
  }
}

/**
 * 6. Entity専用のチャンク分割文字列プロパティ
 */
export class EntityChunkedStringProperty extends ChunkedStringDynamicProperty<
  typeof Entity
> {
  constructor(identifier: string) {
    super(Entity, identifier);
  }
}

/**
 * 7. Player専用のチャンク分割 JSON プロパティ
 */
export class PlayerChunkedJsonProperty<DataT> extends ChunkedJsonDynamicProperty<
  typeof Player,
  DataT
> {
  constructor(identifier: string) {
    super(Player, identifier);
  }
}

/**
 * 8. World専用のチャンク分割 JSON プロパティ
 */
export class WorldChunkedJsonProperty<DataT> extends ChunkedJsonDynamicProperty<
  typeof World,
  DataT
> {
  constructor(identifier: string) {
    super(World, identifier);
  }
}

/**
 * 9. Entity専用のチャンク分割 JSON プロパティ
 */
export class EntityChunkedJsonProperty<DataT> extends ChunkedJsonDynamicProperty<
  typeof Entity,
  DataT
> {
  constructor(identifier: string) {
    super(Entity, identifier);
  }
}

export {
  ChunkedJsonDynamicProperty,
  ChunkedStringDynamicProperty,
  DynamicPropertyBuilder,
} from "./DynamicPropertyBuilder.ts";
export type {
  DynamicPropertyTarget,
  DynamicPropertyTargetClass,
  ValueTypeMap,
} from "./DynamicPropertyBuilder.ts";

export {
  CachedPlayerJsonStore,
  CachedWorldJsonStore,
  invalidatePlayerDpCaches,
  invalidateWorldDpCaches,
  registerPlayerCacheInvalidator,
  registerWorldCacheInvalidator,
} from "./cachedStore.ts";
export type { CachedJsonStoreOptions } from "./cachedStore.ts";
