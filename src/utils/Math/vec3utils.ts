import type { Vector2, Vector3, VectorXZ } from "@minecraft/server";
import { _Math_Utils } from "./_Utils.ts";

type ReadonlyVector3 = Readonly<Vector3>;
type ReadonlyVector2 = Readonly<Vector2>;
type ReadonlyVectorXZ = Readonly<VectorXZ>;

const warnPrefix = "HKlibs.Math.Vector3.";

const _Vector3 = class {
  static readonly NEGATIVE_ONE: ReadonlyVector3 = Object.freeze({ x: -1, y: -1, z: -1 });
  static readonly ZERO: ReadonlyVector3 = Object.freeze({ x: 0, y: 0, z: 0 });
  static readonly ONE: ReadonlyVector3 = Object.freeze({ x: 1, y: 1, z: 1 });
  static readonly WEST: ReadonlyVector3 = Object.freeze({ x: -1, y: 0, z: 0 });
  static readonly EAST: ReadonlyVector3 = Object.freeze({ x: 1, y: 0, z: 0 });
  static readonly NORTH: ReadonlyVector3 = Object.freeze({ x: 0, y: 0, z: -1 });
  static readonly SOUTH: ReadonlyVector3 = Object.freeze({ x: 0, y: 0, z: 1 });
  static readonly UP: ReadonlyVector3 = Object.freeze({ x: 0, y: 1, z: 0 });
  static readonly DOWN: ReadonlyVector3 = Object.freeze({ x: 0, y: -1, z: 0 });
  static readonly LEFT: ReadonlyVector3 = Object.freeze({ x: -1, y: 0, z: 0 });
  static readonly RIGHT: ReadonlyVector3 = Object.freeze({ x: 1, y: 0, z: 0 });
  static readonly FORWARD: ReadonlyVector3 = Object.freeze({ x: 0, y: 0, z: 1 });
  static readonly BACK: ReadonlyVector3 = Object.freeze({ x: 0, y: 0, z: -1 });
  static readonly #_Infinity: ReadonlyVector3 = Object.freeze({
    x: Infinity,
    y: Infinity,
    z: Infinity,
  });

  static create(x: number, y: number, z: number): Vector3 {
    return { x, y, z };
  }

  static fromVector2(v: ReadonlyVector2, z = 0): Vector3 {
    return { x: v.x, y: v.y, z };
  }

  static fromVectorXZ(v: ReadonlyVectorXZ, y = 0): Vector3 {
    return { x: v.x, y, z: v.z };
  }

  static convertToVector2(v: ReadonlyVector3): Vector2 {
    return { x: v.x, y: v.y };
  }

  static convertToVectorXZ(v: ReadonlyVector3): VectorXZ {
    return { x: v.x, z: v.z };
  }

  static equals(v1: ReadonlyVector3, v2: ReadonlyVector3): boolean {
    return v1.x === v2.x && v1.y === v2.y && v1.z === v2.z;
  }

  static toString(
    v: ReadonlyVector3,
    options?: { decimals?: number; delimiter?: string },
  ): string {
    const decimals = options?.decimals ?? 2;
    const str = [v.x.toFixed(decimals), v.y.toFixed(decimals), v.z.toFixed(decimals)];
    return str.join(options?.delimiter ?? ", ");
  }

  // === calculation ===

  static add(v1: ReadonlyVector3, v2: ReadonlyVector3): Vector3 {
    return { x: v1.x + v2.x, y: v1.y + v2.y, z: v1.z + v2.z };
  }

  static sub(v1: ReadonlyVector3, v2: ReadonlyVector3): Vector3 {
    return { x: v1.x - v2.x, y: v1.y - v2.y, z: v1.z - v2.z };
  }

  static inverse(v: ReadonlyVector3): Vector3 {
    return { x: -v.x, y: -v.y, z: -v.z };
  }

  static normalize(v: ReadonlyVector3): Vector3 {
    const length = this.length(v);
    if (length === 0) {
      console.warn(warnPrefix + "normalize: zero length vector - returning zero vector");
      return { ...this.ZERO };
    }
    const inv = 1 / length;
    return { x: v.x * inv, y: v.y * inv, z: v.z * inv };
  }

  static lengthSquared(v: ReadonlyVector3): number {
    return v.x ** 2 + v.y ** 2 + v.z ** 2;
  }

  static length(v: ReadonlyVector3): number {
    return Math.sqrt(this.lengthSquared(v));
  }

  static distanceSquared(v1: ReadonlyVector3, v2: ReadonlyVector3): number {
    return this.lengthSquared(this.sub(v1, v2));
  }

  static distance(v1: ReadonlyVector3, v2: ReadonlyVector3): number {
    return this.length(this.sub(v1, v2));
  }

  /** @returns radian */
  static angle(v1: ReadonlyVector3, v2: ReadonlyVector3): number {
    const denominator = Math.sqrt(this.lengthSquared(v1) * this.lengthSquared(v2));
    if (denominator === 0) {
      console.warn(warnPrefix + "angle: zero length vectors - returning infinity");
      return Infinity;
    }
    return Math.acos(_Math_Utils.clamp(this.dot(v1, v2) / denominator, -1, 1));
  }

  static rotateX(v: ReadonlyVector3, rad: number): Vector3 {
    const c = Math.cos(rad),
      s = Math.sin(rad);
    return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
  }

  static rotateY(v: ReadonlyVector3, rad: number): Vector3 {
    const c = Math.cos(rad),
      s = Math.sin(rad);
    return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
  }

  static rotateZ(v: ReadonlyVector3, rad: number): Vector3 {
    const c = Math.cos(rad),
      s = Math.sin(rad);
    return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z };
  }

  static dot(v1: ReadonlyVector3, v2: ReadonlyVector3): number {
    return v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
  }

  static cross(v1: ReadonlyVector3, v2: ReadonlyVector3): Vector3 {
    return {
      x: v1.y * v2.z - v1.z * v2.y,
      y: v1.z * v2.x - v1.x * v2.z,
      z: v1.x * v2.y - v1.y * v2.x,
    };
  }

  static lerp(v1: ReadonlyVector3, v2: ReadonlyVector3, t: number): Vector3 {
    return {
      x: _Math_Utils.lerp(v1.x, v2.x, t),
      y: _Math_Utils.lerp(v1.y, v2.y, t),
      z: _Math_Utils.lerp(v1.z, v2.z, t),
    };
  }

  static clamp(v: ReadonlyVector3, min: ReadonlyVector3, max: ReadonlyVector3): Vector3 {
    return {
      x: _Math_Utils.clamp(v.x, min.x, max.x),
      y: _Math_Utils.clamp(v.y, min.y, max.y),
      z: _Math_Utils.clamp(v.z, min.z, max.z),
    };
  }

  static abs(v: ReadonlyVector3): Vector3 {
    return { x: Math.abs(v.x), y: Math.abs(v.y), z: Math.abs(v.z) };
  }

  static floor(v: ReadonlyVector3): Vector3 {
    return { x: Math.floor(v.x), y: Math.floor(v.y), z: Math.floor(v.z) };
  }

  static ceil(v: ReadonlyVector3): Vector3 {
    return { x: Math.ceil(v.x), y: Math.ceil(v.y), z: Math.ceil(v.z) };
  }

  static round(v: ReadonlyVector3): Vector3 {
    return { x: Math.round(v.x), y: Math.round(v.y), z: Math.round(v.z) };
  }

  // === scalar ===

  static addScalar(v: ReadonlyVector3, s: number): Vector3 {
    return { x: v.x + s, y: v.y + s, z: v.z + s };
  }

  static subScalar(v: ReadonlyVector3, s: number): Vector3 {
    return { x: v.x - s, y: v.y - s, z: v.z - s };
  }

  static multiplyScalar(v: ReadonlyVector3, s: number): Vector3 {
    return { x: v.x * s, y: v.y * s, z: v.z * s };
  }

  static divideScalar(v: ReadonlyVector3, s: number): Vector3 {
    if (s === 0) {
      console.warn(
        warnPrefix + "divideScalar: division by zero - returning infinite components",
      );
      return { ...this.#_Infinity };
    }
    const inv = 1 / s;
    return { x: v.x * inv, y: v.y * inv, z: v.z * inv };
  }
};
export const vec3utils = _Vector3;
