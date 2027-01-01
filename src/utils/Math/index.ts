import { _Math_Utils } from "./_Utils.ts";
import { vec2utils } from "./vec2utils.ts";
import { vec3utils } from "./vec3utils.ts";
import { vecXZutils } from "./vecXZutils.ts";

// 個別エクスポート（import { vec3utils } from ".../Math/index.ts" 形式用）
export { _Math_Utils as mathUtils, vec2utils, vec3utils, vecXZutils };

// 名前空間まとめたエクスポート（import { HKlibs } from ".../Math/index.ts" 形式用）
export const HKlibs = Object.freeze({
  Math: Object.freeze({
    Utils: _Math_Utils,
    Vector2: vec2utils,
    Vector3: vec3utils,
    VectorXZ: vecXZutils,
  }),
});

export default HKlibs;
