import type { Vector2 } from "@minecraft/server";
import { _Math_Utils } from "./_Utils.ts";

type ReadonlyVector2 = Readonly<Vector2>;

const warnPrefix = "HKlibs.Math.Vector2.";

const _Vector2 = class {
  static readonly NEGATIVE_ONE: ReadonlyVector2 = Object.freeze({ x: -1, y: -1 });
  static readonly ZERO: ReadonlyVector2 = Object.freeze({ x: 0, y: 0 });
  static readonly ONE: ReadonlyVector2 = Object.freeze({ x: 1, y: 1 });
  static readonly #_Infinity: ReadonlyVector2 = Object.freeze({
    x: Infinity,
    y: Infinity,
  });

  static create(x: number, y: number): Vector2 {
    return { x, y };
  }

  static equals(v1: ReadonlyVector2, v2: ReadonlyVector2): boolean {
    return v1.x === v2.x && v1.y === v2.y;
  }

  static toString(
    v: ReadonlyVector2,
    options?: { decimals?: number; delimiter?: string },
  ): string {
    const decimals = options?.decimals ?? 2;
    const str = [v.x.toFixed(decimals), v.y.toFixed(decimals)];
    return str.join(options?.delimiter ?? ", ");
  }

  // === calculation ===

  static add(v1: ReadonlyVector2, v2: ReadonlyVector2): Vector2 {
    return { x: v1.x + v2.x, y: v1.y + v2.y };
  }

  static sub(v1: ReadonlyVector2, v2: ReadonlyVector2): Vector2 {
    return { x: v1.x - v2.x, y: v1.y - v2.y };
  }

  static inverse(v: ReadonlyVector2): Vector2 {
    return { x: -v.x, y: -v.y };
  }

  static normalize(v: ReadonlyVector2): Vector2 {
    const length = this.length(v);
    if (length === 0) {
      console.warn(warnPrefix + "normalize: zero length vector - returning zero vector");
      return { ...this.ZERO };
    }
    const inv = 1 / length;
    return { x: v.x * inv, y: v.y * inv };
  }

  static lengthSquared(v: ReadonlyVector2): number {
    return v.x ** 2 + v.y ** 2;
  }

  static length(v: ReadonlyVector2): number {
    return Math.sqrt(this.lengthSquared(v));
  }

  static distanceSquared(v1: ReadonlyVector2, v2: ReadonlyVector2): number {
    return this.lengthSquared(this.sub(v1, v2));
  }

  static distance(v1: ReadonlyVector2, v2: ReadonlyVector2): number {
    return this.length(this.sub(v1, v2));
  }

  /** @returns radian */
  static angle(v1: ReadonlyVector2, v2: ReadonlyVector2): number {
    const denominator = Math.sqrt(this.lengthSquared(v1) * this.lengthSquared(v2));
    if (denominator === 0) {
      console.warn(warnPrefix + "angle: zero length vectors - returning infinity");
      return Infinity;
    }
    return Math.acos(_Math_Utils.clamp(this.dot(v1, v2) / denominator, -1, 1));
  }

  static rotate(v: ReadonlyVector2, rad: number): Vector2 {
    const c = Math.cos(rad),
      s = Math.sin(rad);
    return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
  }

  static dot(v1: ReadonlyVector2, v2: ReadonlyVector2): number {
    return v1.x * v2.x + v1.y * v2.y;
  }

  static lerp(v1: ReadonlyVector2, v2: ReadonlyVector2, t: number): Vector2 {
    return {
      x: _Math_Utils.lerp(v1.x, v2.x, t),
      y: _Math_Utils.lerp(v1.y, v2.y, t),
    };
  }

  static clamp(v: ReadonlyVector2, min: ReadonlyVector2, max: ReadonlyVector2): Vector2 {
    return {
      x: _Math_Utils.clamp(v.x, min.x, max.x),
      y: _Math_Utils.clamp(v.y, min.y, max.y),
    };
  }

  static abs(v: ReadonlyVector2): Vector2 {
    return { x: Math.abs(v.x), y: Math.abs(v.y) };
  }

  static floor(v: ReadonlyVector2): Vector2 {
    return { x: Math.floor(v.x), y: Math.floor(v.y) };
  }

  static ceil(v: ReadonlyVector2): Vector2 {
    return { x: Math.ceil(v.x), y: Math.ceil(v.y) };
  }

  static round(v: ReadonlyVector2): Vector2 {
    return { x: Math.round(v.x), y: Math.round(v.y) };
  }

  // === scalar ===

  static addScalar(v: ReadonlyVector2, s: number): Vector2 {
    return { x: v.x + s, y: v.y + s };
  }

  static subScalar(v: ReadonlyVector2, s: number): Vector2 {
    return { x: v.x - s, y: v.y - s };
  }

  static multiplyScalar(v: ReadonlyVector2, s: number): Vector2 {
    return { x: v.x * s, y: v.y * s };
  }

  static divideScalar(v: ReadonlyVector2, s: number): Vector2 {
    if (s === 0) {
      console.warn(
        warnPrefix + "divideScalar: division by zero - returning infinite components",
      );
      return { ...this.#_Infinity };
    }
    const inv = 1 / s;
    return { x: v.x * inv, y: v.y * inv };
  }
};
export const vec2utils = _Vector2;
