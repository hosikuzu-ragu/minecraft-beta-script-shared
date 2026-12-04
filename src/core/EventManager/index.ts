// EventManager の共通入口（バージョン非依存の実装層のみ）。
// eventManager 本体は ./beta.ts から import すること。
// （両ラインの生成層をここでまとめると、使わない側の signals まで読み込まれるため分けている）
export * from "./EventRegistry.ts";
export * from "./factory.ts";
