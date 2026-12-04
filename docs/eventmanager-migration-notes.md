# EventManager TS 移植 — NOTES

移植元（VPS の読み取り専用コピーからテキストとして読んだもの）:
- stable ライン: `HSKZ-spectating/scripts/core/EventManager/`（Siege-Addon-static と比較検証あり、下記）
- beta ライン: `hosikuzu-utilities-v2/scripts/core/EventManager/`

検証環境: ステージング内で `@minecraft/server@2.10.0` + `typescript@^7.0.2` を入れ、
`tsc --noEmit` をライン別 tsconfig で実行。生成スクリプト・元 JS は一切実行していない。

---

## 1. 2変種の差分一覧（ファイル別）

### main.js（stable 127行 / beta 133行）
- **ロジックは完全に同一。** 差分は整形のみ（stable: 4スペース・セミコロンなし /
  beta: 2スペース・セミコロンあり・prettier 風の折り返し）。
- → 実装はそのまま一本化できた。

### signals.js（stable 95行 / beta 115行）
beta が多いのは beta API で追加されたイベント分:
- WorldBefore: +chatSend, +playerItemAttackEntity, +playerPlaceBlock, +worldClockOnRestart
- WorldAfter: +chatSend, +entityStopSneaking, +entityTamed, +messageReceive,
  +packSettingChange, +playerCraftRecipe, +playerCursorItemGrab,
  +playerCursorItemRelease, +playerUseNameTag, +soundCompleted,
  +worldClockOnPaused/OnResumed/OnTimeMarker/OnTimeModified
- SystemBefore: +watchdogTerminate

### types.js（stable 176行 / beta 207行）
- signals と同じ顔ぶれの差分（beta 追加イベントの型）。
- ただし **stable の types.js は stable の signals.js と食い違っている**（§3 が本題）。

### util-generate-types-n-signals.js（生成スクリプト）
- spectating 版と Siege 版: **dtsPath のユーザー名だけが違う**
  （spectating = `C:\Users\akihi\...`、Siege = `C:\Users\hskz\...` の固定パス）。
  それ以外はバイト単位で同一ロジック。
- beta 版（140行）: パスを `process.env.LOCALAPPDATA` + `path.join` で組み立てる形に
  改良されている。抽出ロジック（`export class XxxEvents` から
  `readonly name: XxxSignal;` を正規表現で拾い、末尾の "Signal" を落として
  イベント型名にする）と出力テンプレートは両版共通。
- 潜在バグ: 上記の機械的変換では `ShutdownBeforeEventSignal → ShutdownBeforeEvent`
  のような**実在しない型名**になる（実際の型は `ShutdownEvent` / `StartupEvent`）。
  既存 types.js ではこの2件だけ正しい名前になっており、手修正されていたとみられる。

### Siege-Addon-static と HSKZ-spectating の同一性（md5 で検証）
- main.js / signals.js / types.js: **完全一致**。
- util-generate-types-n-signals.js: **不一致**（上記の dtsPath ユーザー名のみ）。

## 2. stable の生成物は「2.10.0 の実物」とも食い違っている

ステージングに実 `@minecraft/server@2.10.0` を入れ、その index.d.ts の
イベントクラス実在メンバーと比較した結果:

| グループ | 2.10.0 実物 | 旧 stable signals.js | 旧 stable types.js |
|---|---|---|---|
| WorldBefore | 14 | 14（一致） | 13（entityTamed 欠落） |
| WorldAfter | 61 | 58（entityStopSneaking / entityTamed / soundCompleted 欠落） | 62（beta 専用の chatSend / messageReceive / packSettingChange / playerUseNameTag を含み、実在の3件が欠落） |
| SystemBefore | 2 | 2（一致） | 3（beta 専用 watchdogTerminate を含む） |
| SystemAfter | 1 | 1（一致） | 1（一致） |

つまり旧 stable の2ファイルは、**別々の時期に別バージョンの d.ts から生成された**
（types.js は beta 寄りの d.ts、signals.js は 2.10.0 より古い d.ts が元）。
実害の例: stable パックで `worldAfterEvent.on('chatSend', ...)` は型を通るが
実行時は signals に無いため `chatSend is undefined` のエラーになる。逆に
`entityTamed`（before）は実行できるのに型に無い。

beta 版は types / signals が相互に一致しており、この問題はない。

## 3. 一本化の判断

- **実装層（EventRegistry / factory）は1本化**。根拠: main.js のロジック同一性。
  整形は beta 版のスタイル（2スペース・セミコロン）に寄せた。
- **生成層はライン別に分離**（`generated/stable-2.10.0/` と `generated/beta/`）。
  パックは自分のラインのエントリ（`stable.ts` / `beta.ts`）を import する。
- **stable の生成層は旧ファイルの転記ではなく、実 2.10.0 の d.ts から生成相当で作成**した。
  根拠: §2 のとおり旧ファイル同士が矛盾し、どちらを転記しても壊れた状態を持ち込むため。
  これにより §2 の不整合は stable ラインについては解消される
  （chatSend 等の beta 専用イベントは stable の型から落ち、entityTamed 等が揃う）。
- **beta の生成層は beta 版 types.js / signals.js の忠実な転記**
  （JSDoc typedef → TS interface、import は `import type` に変更）。
  beta 同士は整合していたため転記で問題ない。
- **生成スクリプトは beta 版を正として TS 化**（`tools/generate-types-n-signals.ts`）。
  追加した変更: 出力の TS 化、d.ts パスと出力先の引数化、
  ShutdownEvent / StartupEvent の例外表（§1 の潜在バグ対応）。
- EventRegistry の内部保持（ハンドラ配列）は元の `any[]` 設計を尊重し、
  型は公開 API（on / emit の引数）で担保する形にした。

## 4. tsc --noEmit の結果（@minecraft/server@2.10.0 の型に対して）

- **stable 構成（実装層 + stable 生成層 + stable.ts）: エラー 0 件（exit 0）。**
- **生成ツール（tools/）: エラー 0 件**（@types/node 前提で別 tsconfig で検証）。
- **beta 構成: エラー 32 件、すべて「beta 専用シンボルが 2.10.0 に存在しない」**もので、
  構造的な不整合は 0 件。内訳は以下の 16 シンボル × 2 箇所（types.ts の import と
  signals.ts のプロパティ参照）:
  ChatSendBeforeEvent / PlayerItemAttackEntityBeforeEvent / PlayerPlaceBlockBeforeEvent /
  WorldClockOnRestartBeforeEvent / ChatSendAfterEvent / MessageReceiveAfterEvent /
  PackSettingChangeAfterEvent / PlayerCraftRecipeAfterEvent /
  PlayerCursorItemGrabAfterEvent / PlayerCursorItemReleaseAfterEvent /
  PlayerUseNameTagAfterEvent / WorldClockOnPausedAfterEvent /
  WorldClockOnResumedAfterEvent / WorldClockOnTimeMarkerAfterEvent /
  WorldClockOnTimeModifiedAfterEvent / WatchdogTerminateBeforeEvent
  → beta ラインの検証には beta 版の型定義が別途必要（§5）。

## 5. 未解決点

1. **beta ラインの型検証ができていない。** utilities-v2 の manifest は `beta` 指定で、
   開発 PC の TS キャッシュにある @minecraft/server の正確なバージョンが不明。
   beta 層はその d.ts で再生成＋検証するのが前提。再生成すれば §4 の16シンボルの
   実在も同時に確定する。
2. **生成元 d.ts のバージョン管理が属人的。** 生成スクリプトは
   `%LOCALAPPDATA%\Microsoft\TypeScript\6.0\...` のキャッシュを読むため、
   「いつの beta で生成したか」が残らない。shared では生成時に
   対象バージョンを生成ファイルのヘッダへ残す運用にしたい（本ドラフトの
   stable 層ヘッダには手書きで 2.10.0 と入れてある）。
3. **stable パック側の利用箇所の棚卸しは未実施。** §2 の不整合イベント
   （chatSend / messageReceive / packSettingChange / playerUseNameTag /
   watchdogTerminate）を spectating / Siege-static の本体コードが
   EventManager 経由で使っていると、stable 層の型から落ちたことで
   コンパイルエラーとして顕在化する（実行時は元々 undefined エラーだったはず）。
   パック移行時に grep で確認すること。
4. subscribe の戻り値: 2.10.0 の Before 系シグナルは subscribe が
   コールバック自体を返す型だが、EventRegistry は元の設計どおり戻り値を
   使っていない（unsubscribe は保持した wrapper を渡す方式）。TS 上は
   SignalLike の `void` 戻り値に代入可能なため問題なし。そのまま維持した。

## 6. shared へ入れる際の配置案

本ドラフトのディレクトリ構成をそのまま shared の `src/core/EventManager/` に置く:

```
src/core/EventManager/
├─ EventRegistry.ts        … 実装（バージョン非依存）
├─ factory.ts              … 生成層バンドル → eventManager 組み立て
├─ index.ts                … 実装層のみの公開入口
├─ stable.ts               … stable ライン用 eventManager（パックはこれを import）
├─ beta.ts                 … beta ライン用 eventManager
└─ generated/
   ├─ stable-2.10.0/{types.ts, signals.ts}
   └─ beta/{types.ts, signals.ts}
tools/generate-types-n-signals.ts  … shared の tools/ に配置
```

- package.json の exports に `./core/EventManager/stable` と
  `./core/EventManager/beta` のサブパスを追加する想定
  （`./core/EventManager` は index.ts = 実装層のみ）。
- 運用: API バージョンが上がったら対象ラインの generated/ を再生成し、
  shared のタグを切る。stable が上がった場合はフォルダ名も
  `stable-<新バージョン>` に改める。
- パック側の移行: `scripts/core/EventManager/` を削除し、
  `import { eventManager } from "@hosikuzu/shared/core/EventManager/stable"`
  （beta ラインは `/beta`）に置き換える。公開 API の形
  （eventManager.worldBeforeEvent.on(...) 等）は元の main.js と同一に保ってある。
