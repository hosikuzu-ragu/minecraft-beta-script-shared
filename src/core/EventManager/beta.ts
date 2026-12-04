// beta ライン用エントリ: beta の生成層で組み立てた eventManager。
// 使い方（パック側）:
//   import { eventManager } from "@hosikuzu/shared/core/EventManager/beta";
import { createEventManager } from "./factory.ts";
import { EventSignals } from "./generated/beta/signals.ts";

export type {
  SystemAfterEventMap,
  SystemBeforeEventMap,
  WorldAfterEventMap,
  WorldBeforeEventMap,
} from "./generated/beta/types.ts";

export const eventManager = createEventManager({
  worldBefore: EventSignals.WorldBeforeEventSignals,
  worldAfter: EventSignals.WorldAfterEventSignals,
  systemBefore: EventSignals.SystemBeforeEventSignals,
  systemAfter: EventSignals.SystemAfterEventSignals,
});
