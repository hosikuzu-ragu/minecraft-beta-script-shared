const _Utils = class {
  static radToDeg(rad: number): number {
    return (rad * 180) / Math.PI;
  }

  static degToRad(deg: number): number {
    return (deg * Math.PI) / 180;
  }

  static clamp(value: number, min: number, max: number): number {
    if (min > max) throw new Error("clamp: min must be <= max");
    return value < min ? min : value > max ? max : value;
  }

  /**
   * 線形補間
   */
  static lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }
};
export const _Math_Utils = _Utils;
