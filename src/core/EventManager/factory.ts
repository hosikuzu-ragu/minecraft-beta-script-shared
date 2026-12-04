// 生成層の signals バンドルから eventManager 一式を組み立てるファクトリ。
//
// 元の main.js は EventSignals を直接 import して4つの EventRegistry を
// モジュール直下で生成していた。TS 版では生成層（対象 API バージョンごとに変わる）を
// 引数で差し替えられるようにし、ライン別エントリ（beta.ts）が
// それぞれの生成層を渡す形にした。組み立て後の形（eventManager の4プロパティ）は元と同一。

import { EventRegistry, type SignalMap } from "./EventRegistry.ts";

export interface EventSignalsBundle<
  Wb extends object,
  Wa extends object,
  Sb extends object,
  Sa extends object,
> {
  worldBefore: SignalMap<Wb>;
  worldAfter: SignalMap<Wa>;
  systemBefore: SignalMap<Sb>;
  systemAfter: SignalMap<Sa>;
}

export function createEventManager<
  Wb extends object,
  Wa extends object,
  Sb extends object,
  Sa extends object,
>(signals: EventSignalsBundle<Wb, Wa, Sb, Sa>) {
  return {
    worldBeforeEvent: new EventRegistry<Wb>(signals.worldBefore),
    worldAfterEvent: new EventRegistry<Wa>(signals.worldAfter),
    systemBeforeEvent: new EventRegistry<Sb>(signals.systemBefore),
    systemAfterEvent: new EventRegistry<Sa>(signals.systemAfter),
  };
}
