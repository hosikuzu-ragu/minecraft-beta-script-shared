import { CommandPermissionLevel } from "@minecraft/server";
import type { Player } from "@minecraft/server";

export type ActionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isAdmin(player: Player): boolean {
  return player.commandPermissionLevel >= CommandPermissionLevel.Admin;
}
