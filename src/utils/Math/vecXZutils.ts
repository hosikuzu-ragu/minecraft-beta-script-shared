import type { VectorXZ } from "@minecraft/server";
import { _Math_Utils } from "./_Utils.ts";

type ReadonlyVectorXZ = Readonly<VectorXZ>;

const warnPrefix = "HKlibs.Math.VectorXZ.";

const _VectorXZ = class {
  static readonly NEGATIVE_ONE: ReadonlyVectorXZ = Object.freeze({ x: -1, z: -1 });
  static readonly ZERO: ReadonlyVectorXZ = Object.freeze({ x: 0, z: 0 });
  static readonly ONE: ReadonlyVectorXZ = Object.freeze({ x: 1, z: 1 });
  static readonly #_Infinity: ReadonlyVectorXZ = Object.freeze({
    x: Infinity,
    z: Infinity,
  });

  static create(x: number, z: number): VectorXZ {
    return { x, z };
  }

  static equals(v1: ReadonlyVectorXZ, v2: ReadonlyVectorXZ): boolean {
    return v1.x === v2.x && v1.z === v2.z;
  }

  static toString(
    v: ReadonlyVectorXZ,
    options?: { decimals?: number; delimiter?: string },
  ): string {
    const decimals = options?.decimals ?? 2;
    const str = [v.x.toFixed(decimals), v.z.toFixed(decimals)];
    return str.join(options?.delimiter ?? ", ");
  }

  // === calculation ===

  static add(v1: ReadonlyVectorXZ, v2: ReadonlyVectorXZ): VectorXZ {
    return { x: v1.x + v2.x, z: v1.z + v2.z };
  }

  static sub(v1: ReadonlyVectorXZ, v2: ReadonlyVectorXZ): VectorXZ {
    return { x: v1.x - v2.x, z: v1.z - v2.z };
  }

  static inverse(v: ReadonlyVectorXZ): VectorXZ {
    return { x: -v.x, z: -v.z };
  }

  static normalize(v: ReadonlyVectorXZ): VectorXZ {
    const length = this.length(v);
    if (length === 0) {
      console.warn(warnPrefix + "normalize: zero length vector - returning zero vector");
      return { ...this.ZERO };
    }
    const inv = 1 / length;
    return { x: v.x * inv, z: v.z * inv };
  }

  static lengthSquared(v: ReadonlyVectorXZ): number {
    return v.x ** 2 + v.z ** 2;
  }

  static length(v: ReadonlyVectorXZ): number {
    return Math.sqrt(this.lengthSquared(v));
  }

  static distanceSquared(v1: ReadonlyVectorXZ, v2: ReadonlyVectorXZ): number {
    return this.lengthSquared(this.sub(v1, v2));
  }

  static distance(v1: ReadonlyVectorXZ, v2: ReadonlyVectorXZ): number {
    return this.length(this.sub(v1, v2));
  }

  /** @returns radian */
  static angle(v1: ReadonlyVectorXZ, v2: ReadonlyVectorXZ): number {
    const denominator = Math.sqrt(this.lengthSquared(v1) * this.lengthSquared(v2));
    if (denominator === 0) {
      console.warn(warnPrefix + "angle: zero length vectors - returning infinity");
      return Infinity;
    }
    return Math.acos(_Math_Utils.clamp(this.dot(v1, v2) / denominator, -1, 1));
  }

  static rotate(v: ReadonlyVectorXZ, rad: number): VectorXZ {
    const c = Math.cos(rad),
      s = Math.sin(rad);
    return { x: v.x * c + v.z * s, z: -v.x * s + v.z * c };
  }

  static dot(v1: ReadonlyVectorXZ, v2: ReadonlyVectorXZ): number {
    return v1.x * v2.x + v1.z * v2.z;
  }

  static lerp(v1: ReadonlyVectorXZ, v2: ReadonlyVectorXZ, t: number): VectorXZ {
    return {
      x: _Math_Utils.lerp(v1.x, v2.x, t),
      z: _Math_Utils.lerp(v1.z, v2.z, t),
    };
  }

  static clamp(
    v: ReadonlyVectorXZ,
    min: ReadonlyVectorXZ,
    max: ReadonlyVectorXZ,
  ): VectorXZ {
    return {
      x: _Math_Utils.clamp(v.x, min.x, max.x),
      z: _Math_Utils.clamp(v.z, min.z, max.z),
    };
  }

  static abs(v: ReadonlyVectorXZ): VectorXZ {
    return { x: Math.abs(v.x), z: Math.abs(v.z) };
  }

  static floor(v: ReadonlyVectorXZ): VectorXZ {
    return { x: Math.floor(v.x), z: Math.floor(v.z) };
  }

  static ceil(v: ReadonlyVectorXZ): VectorXZ {
    return { x: Math.ceil(v.x), z: Math.ceil(v.z) };
  }

  static round(v: ReadonlyVectorXZ): VectorXZ {
    return { x: Math.round(v.x), z: Math.round(v.z) };
  }

  // === scalar ===

  static addScalar(v: ReadonlyVectorXZ, s: number): VectorXZ {
    return { x: v.x + s, z: v.z + s };
  }

  static subScalar(v: ReadonlyVectorXZ, s: number): VectorXZ {
    return { x: v.x - s, z: v.z - s };
  }

  static multiplyScalar(v: ReadonlyVectorXZ, s: number): VectorXZ {
    return { x: v.x * s, z: v.z * s };
  }

  static divideScalar(v: ReadonlyVectorXZ, s: number): VectorXZ {
    if (s === 0) {
      console.warn(
        warnPrefix + "divideScalar: division by zero - returning infinite components",
      );
      return { ...this.#_Infinity };
    }
    const inv = 1 / s;
    return { x: v.x * inv, z: v.z * inv };
  }
};
export const vecXZutils = _VectorXZ;
