// 共通 core の置き場。
// パック側は各部品のサブパスから import する（ここでは re-export しない。
// Scheduler は import 時点で runInterval が回り始め、CustomCommandManager は
// startup を購読するなど、読み込み自体に副作用がある部品を含むため、
// ルート経由で全部入りになるのを避けている）。
// - EventManager: ライン別のサブパスから import する:
//     "@hosikuzu/shared/core/EventManager/beta"（beta ライン。このリポジトリ）
//     stable ラインは minecraft-script-shared リポジトリ側の
//     "@hosikuzu/shared/core/EventManager/stable"
// - Scheduler: "@hosikuzu/shared/core/Scheduler"
// - CustomCommandManager: "@hosikuzu/shared/core/CustomCommandManager"
// - PlayerStore: "@hosikuzu/shared/core/PlayerStore"
// - CooldownManager: "@hosikuzu/shared/core/CooldownManager"
// - ActionBarManager: "@hosikuzu/shared/core/ActionBarManager"
export {};
