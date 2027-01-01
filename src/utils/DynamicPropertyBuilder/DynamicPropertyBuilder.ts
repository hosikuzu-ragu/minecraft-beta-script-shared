import type { Vector3 } from "@minecraft/server";

/**
 * DynamicProperty を扱えるインスタンスのインターフェース
 */
export interface DynamicPropertyTarget {
  getDynamicProperty(
    identifier: string,
  ): string | number | boolean | Vector3 | undefined;
  setDynamicProperty(
    identifier: string,
    value?: string | number | boolean | Vector3,
  ): void;
}

/**
 * prototype に DynamicPropertyTarget を持つクラス（コンストラクタ関数）
 */
export interface DynamicPropertyTargetClass {
  prototype: DynamicPropertyTarget;
}

/**
 * 値として許可する型とそのマッピング
 */
export interface ValueTypeMap {
  string: string;
  number: number;
  boolean: boolean;
  vector: Vector3;
}

export class DynamicPropertyBuilder<
  TargetClassT extends DynamicPropertyTargetClass,
  ValueKeyT extends keyof ValueTypeMap,
> {
  targetType: TargetClassT;
  identifier: string;
  valueType: ValueKeyT;

  constructor(targetType: TargetClassT, identifier: string, valueType: ValueKeyT) {
    this.targetType = targetType;
    this.identifier = identifier;
    this.valueType = valueType;
  }

  get(target: TargetClassT["prototype"]): ValueTypeMap[ValueKeyT] | undefined {
    return target.getDynamicProperty(this.identifier) as
      | ValueTypeMap[ValueKeyT]
      | undefined;
  }

  set(
    target: TargetClassT["prototype"],
    value: ValueTypeMap[ValueKeyT] | undefined,
  ): void {
    // 制約により setDynamicProperty の存在が保証されているためエラーにならない
    target.setDynamicProperty(this.identifier, value);
  }

  delete(target: TargetClassT["prototype"]): void {
    target.setDynamicProperty(this.identifier, undefined);
  }
}

/**
 * UTF-16 1文字は UTF-8 で最大 3 バイト（サロゲートペアの2文字で最大 4 バイト）。
 * 8000 文字ごとに分割すれば最大 24000 バイトとなり、Bedrock の 32767 バイト上限を安全に下回る。
 */
const MAX_CHUNK_CHARS = 8000;

function splitIntoChunks(value: string): string[] {
  if (value.length === 0) return [];
  const chunks: string[] = [];
  let offset = 0;
  while (offset < value.length) {
    let end = Math.min(offset + MAX_CHUNK_CHARS, value.length);
    if (end < value.length) {
      const lastCode = value.charCodeAt(end - 1);
      // 上位サロゲート (0xD800..0xDBFF) で境界が切れないように1文字戻す
      if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
        end -= 1;
      }
    }
    chunks.push(value.slice(offset, end));
    offset = end;
  }
  return chunks;
}

/**
 * 32KB 上限を回避するために文字列を自動分割して保存する DynamicProperty ラッパー
 */
export class ChunkedStringDynamicProperty<
  TargetClassT extends DynamicPropertyTargetClass,
> {
  targetType: TargetClassT;
  identifier: string;

  constructor(targetType: TargetClassT, identifier: string) {
    this.targetType = targetType;
    this.identifier = identifier;
  }

  #countKey(): string {
    return `${this.identifier}:__count`;
  }

  #chunkKey(index: number): string {
    return `${this.identifier}:__chunk_${index}`;
  }

  #readCount(target: TargetClassT["prototype"]): number | undefined {
    const raw = target.getDynamicProperty(this.#countKey());
    if (typeof raw === "number" && Number.isInteger(raw) && raw >= 0) {
      return raw;
    }
    return undefined;
  }

  get(target: TargetClassT["prototype"]): string | undefined {
    const count = this.#readCount(target);
    if (count !== undefined) {
      if (count === 0) return "";
      const parts: string[] = [];
      for (let i = 0; i < count; i++) {
        const chunk = target.getDynamicProperty(this.#chunkKey(i));
        if (typeof chunk !== "string") return undefined;
        parts.push(chunk);
      }
      return parts.join("");
    }
    // 旧単一キー保存データとの互換フォールバック
    const legacy = target.getDynamicProperty(this.identifier);
    return typeof legacy === "string" ? legacy : undefined;
  }

  set(target: TargetClassT["prototype"], value: string | undefined): void {
    if (value === undefined) {
      this.delete(target);
      return;
    }
    const prevCount = this.#readCount(target) ?? 0;
    const chunks = splitIntoChunks(value);
    for (let i = 0; i < chunks.length; i++) {
      target.setDynamicProperty(this.#chunkKey(i), chunks[i]);
    }
    target.setDynamicProperty(this.#countKey(), chunks.length);
    target.setDynamicProperty(this.identifier, undefined);
    for (let i = chunks.length; i < prevCount; i++) {
      target.setDynamicProperty(this.#chunkKey(i), undefined);
    }
  }

  delete(target: TargetClassT["prototype"]): void {
    const prevCount = this.#readCount(target) ?? 0;
    for (let i = 0; i < prevCount; i++) {
      target.setDynamicProperty(this.#chunkKey(i), undefined);
    }
    target.setDynamicProperty(this.#countKey(), undefined);
    target.setDynamicProperty(this.identifier, undefined);
  }
}

/**
 * チャンク分割保存に対応した JSON 用 DynamicProperty ラッパー
 */
export class ChunkedJsonDynamicProperty<
  TargetClassT extends DynamicPropertyTargetClass,
  DataT,
> {
  #storage: ChunkedStringDynamicProperty<TargetClassT>;

  constructor(targetType: TargetClassT, identifier: string) {
    this.#storage = new ChunkedStringDynamicProperty(targetType, identifier);
  }

  getRaw(target: TargetClassT["prototype"]): unknown {
    const raw = this.#storage.get(target);
    if (!raw) return undefined;
    try {
      return JSON.parse(raw);
    } catch {
      return undefined;
    }
  }

  set(target: TargetClassT["prototype"], value: DataT): void {
    this.#storage.set(target, JSON.stringify(value));
  }

  delete(target: TargetClassT["prototype"]): void {
    this.#storage.delete(target);
  }
}
