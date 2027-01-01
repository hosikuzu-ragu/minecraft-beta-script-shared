// ActionBarManager: 複数モジュール間のアクションバー表示を優先度付きで調停・合成する。
// 依存は @minecraft/server（stable API）、TaskScheduler、PlayerStore のみ。

import { EntityComponentTypes, EquipmentSlot, system, world } from "@minecraft/server";
import type { Player } from "@minecraft/server";
import { createPlayerStore } from "../PlayerStore/index.ts";
import { TaskScheduler } from "../Scheduler/index.ts";
import type {
  ActionBarMessageOptions,
  ActionBarProvider,
  ActionBarSink,
} from "./types.ts";

interface TransientEntry {
  id: string;
  text: string;
  priority: number;
  exclusive: boolean;
  expiresAtTick: number;
}

interface RenderItem {
  text: string;
  priority: number;
  exclusive: boolean;
  order: number;
}

const defaultSink: ActionBarSink = (player, text) => {
  try {
    player.onScreenDisplay.setActionBar(text);
  } catch {
    // 表示失敗時は無視
  }
};

const providers = new Map<string, ActionBarProvider>();
const transientMessages = createPlayerStore<Map<string, TransientEntry>>();
const renderedPlayers = createPlayerStore<boolean>();
const muteItems = new Set<string>();

let updateIntervalTicks = 4;
let maxLines = 4;
let sink: ActionBarSink = defaultSink;

function isMutedByHeldItem(player: Player): boolean {
  if (muteItems.size === 0) return false;
  try {
    const held = player
      .getComponent(EntityComponentTypes.Equippable)
      ?.getEquipment(EquipmentSlot.Mainhand);
    return Boolean(held && muteItems.has(held.typeId));
  } catch {
    return false;
  }
}

function renderForPlayer(player: Player, currentTick: number): void {
  if (isMutedByHeldItem(player)) {
    // 競合アイテムのアクションバー表示を邪魔しないよう上書きしない
    renderedPlayers.delete(player);
    return;
  }

  const items: RenderItem[] = [];
  let order = 0;

  for (const provider of providers.values()) {
    let text: string | undefined;
    try {
      text = provider.getText(player);
    } catch (err) {
      console.error(`[ActionBarManager] Provider "${provider.id}" failed:`, err);
      continue;
    }
    if (text && text.length > 0) {
      items.push({
        text,
        priority: provider.priority,
        exclusive: provider.exclusive === true,
        order: order++,
      });
    }
  }

  const transientMap = transientMessages.get(player);
  if (transientMap) {
    for (const [id, entry] of transientMap) {
      if (currentTick >= entry.expiresAtTick) {
        transientMap.delete(id);
        continue;
      }
      if (entry.text.length > 0) {
        items.push({
          text: entry.text,
          priority: entry.priority,
          exclusive: entry.exclusive,
          order: order++,
        });
      }
    }
    if (transientMap.size === 0) {
      transientMessages.delete(player);
    }
  }

  if (items.length === 0) {
    if (renderedPlayers.has(player)) {
      sink(player, "");
      renderedPlayers.delete(player);
    }
    return;
  }

  items.sort((a, b) => b.priority - a.priority || a.order - b.order);

  const output = items[0].exclusive
    ? items[0].text
    : items
        .slice(0, maxLines)
        .map((item) => item.text)
        .join("\n");

  sink(player, output);
  renderedPlayers.set(player, true);
}

const renderTick = (): void => {
  const currentTick = system.currentTick;
  if (currentTick % updateIntervalTicks !== 0) return;
  if (
    providers.size === 0 &&
    transientMessages.size === 0 &&
    renderedPlayers.size === 0
  ) {
    return;
  }

  for (const player of world.getPlayers()) {
    if (!player.isValid) continue;
    renderForPlayer(player, currentTick);
  }
};

TaskScheduler.register(renderTick, 1);

export const ActionBarManager = {
  registerProvider(provider: ActionBarProvider): () => void {
    providers.set(provider.id, provider);
    return () => {
      if (providers.get(provider.id) === provider) {
        providers.delete(provider.id);
      }
    };
  },

  unregisterProvider(id: string): void {
    providers.delete(id);
  },

  push(player: Player, options: ActionBarMessageOptions): void {
    if (!player.isValid) return;
    const duration = Number.isFinite(options.durationTicks)
      ? Math.max(1, Math.floor(options.durationTicks))
      : 40;
    const map = transientMessages.getOrCreate(
      player,
      () => new Map<string, TransientEntry>(),
    );
    map.set(options.id, {
      id: options.id,
      text: options.text,
      priority: options.priority,
      exclusive: options.exclusive === true,
      expiresAtTick: system.currentTick + duration,
    });
  },

  pushAll(options: ActionBarMessageOptions): void {
    for (const player of world.getPlayers()) {
      if (!player.isValid) continue;
      ActionBarManager.push(player, options);
    }
  },

  clear(player: Player, id?: string): void {
    if (id === undefined) {
      transientMessages.delete(player);
      return;
    }
    const map = transientMessages.get(player);
    if (!map) return;
    map.delete(id);
    if (map.size === 0) {
      transientMessages.delete(player);
    }
  },

  addMuteItem(itemId: string): void {
    muteItems.add(itemId);
  },

  removeMuteItem(itemId: string): void {
    muteItems.delete(itemId);
  },

  setMuteItems(itemIds: Iterable<string>): void {
    muteItems.clear();
    for (const id of itemIds) {
      muteItems.add(id);
    }
  },

  setUpdateInterval(ticks: number): void {
    if (!Number.isFinite(ticks)) return;
    updateIntervalTicks = Math.max(1, Math.floor(ticks));
  },

  setMaxLines(lines: number): void {
    if (!Number.isFinite(lines)) return;
    maxLines = Math.max(1, Math.floor(lines));
  },

  setSink(customSink: ActionBarSink): void {
    sink = customSink;
  },

  resetSink(): void {
    sink = defaultSink;
  },
};
