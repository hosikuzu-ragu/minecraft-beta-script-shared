// CustomCommandManager (v2.0.0)
// CustomCommandBuilder で組み立てたコマンドを startup イベントで一括登録するマネージャ。
// 旧 v2manager.js の構想（.register() 書き忘れ防止・名前と機能の一致）を正式実装化。

import { CustomCommandStatus, system } from "@minecraft/server";
import type { CustomCommandResult, StartupEvent } from "@minecraft/server";
import { CustomCommandBuilder } from "./builder.ts";
import { CustomCommandConfig } from "./config.ts";
import type { BuiltCustomCommand } from "./types.ts";

const registeredCommands: BuiltCustomCommand[] = [];

function toNamespaced(namespace: string, rawName: string): string {
  return `${namespace}:${rawName.toLowerCase()}`;
}

function areStringArraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

system.beforeEvents.startup.subscribe((ev: StartupEvent) => {
  if (registeredCommands.length === 0) return;

  const namespace = CustomCommandConfig.NAME_SPACE.trim();
  if (namespace.length === 0) {
    throw new Error(
      "[CustomCommandManager] NAME_SPACE is empty. Call setCustomCommandNameSpace() before startup.",
    );
  }

  const registry = ev.customCommandRegistry;
  const registeredEnums = new Map<string, string[]>();

  for (const command of registeredCommands) {
    for (const enumDef of command.enums) {
      const enumName = toNamespaced(namespace, enumDef.rawName);
      const existing = registeredEnums.get(enumName);
      if (existing) {
        if (!areStringArraysEqual(existing, enumDef.values)) {
          throw new Error(
            `[CustomCommandManager] Conflicting enum values for "${enumName}".`,
          );
        }
        continue;
      }
      registry.registerEnum(enumName, enumDef.values);
      registeredEnums.set(enumName, enumDef.values);
    }

    registry.registerCommand(
      {
        name: toNamespaced(namespace, command.rawName),
        description: command.description,
        permissionLevel: command.permissionLevel,
        cheatsRequired: command.cheatsRequired,
        mandatoryParameters: command.mandatoryParameters.map((p) => ({
          name: toNamespaced(namespace, p.rawName),
          type: p.type,
        })),
        optionalParameters: command.optionalParameters.map((p) => ({
          name: toNamespaced(namespace, p.rawName),
          type: p.type,
        })),
      },
      command.handler,
    );
  }
});

export class CustomCommandManager {
  static success(message?: string): CustomCommandResult {
    return { message, status: CustomCommandStatus.Success };
  }

  static failure(message?: string): CustomCommandResult {
    return { message, status: CustomCommandStatus.Failure };
  }

  static register(builder: CustomCommandBuilder): void {
    registeredCommands.push(builder.build());
  }

  static registerAll(...builders: CustomCommandBuilder[]): void {
    for (const builder of builders) {
      CustomCommandManager.register(builder);
    }
  }
}
