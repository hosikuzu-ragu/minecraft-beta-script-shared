# @hosikuzu/shared

Minecraft Bedrock Script API 用の共通コード（core / utils）の **beta ライン**
リポジトリ。stable ラインは `minecraft-script-shared` リポジトリにある
（2026-12-04 にラインごとにリポジトリを分離した。実装部分は両リポジトリで
同内容を保つ）。
各パックからは git 依存で取り込む:

```json
"@hosikuzu/shared": "github:hosikuzu-ragu/minecraft-beta-script-shared#v2.13.0-beta.1.26.70-2"
```

## 配布のルール
- TS ソースのまま配る（ビルド済み JS は配らない）。取り込む側の esbuild が
  パックのバンドル時に一緒にコンパイルする。
- `@minecraft/server` 等の実物はゲームが提供し、バンドル側で external
  になる前提。型も実体も常に消費側パックが供給する（下記「@minecraft/*
  の供給は消費側の責任」参照）。
- 各パックは好きなタイミングでタグを更新して追随する。

### タグの付け方（2026-12-03 決定）
タグは「時系列のバージョン」ではなく「**どの API ライン向けか**」のラベル。
形式: `v<対象 @minecraft/server のバージョン>-<shared 側の改訂番号>`
- beta: `v<beta の API 部分>-beta.<ゲーム版>-<改訂>`、例 `v2.12.0-beta.1.26.66-1`。
  beta の完全な版文字列（-stable や -preview.<連番> まで）は生成ファイルのヘッダに残す。
- **古い世代向けのタグを後から出すのは問題ない**。git のタグはただの名前で、
  利用側はタグを exact に指定するため。ただし GitHub Releases の「Latest」は
  公開順で付くので、旧世代向けは Release を作らずタグだけにすると誤認がない。
  beta の Release は Pre-release として公開する。
- `package.json` の version は対象 beta API バージョンに寄せる（改訂番号はタグのみ）。

### @minecraft/* の供給は消費側の責任
- shared は **peerDependencies を持たない**。shared の TS ソースは消費側
  パックのプロジェクト内でコンパイルされるため、`@minecraft/*` の型と
  実体は常にパック側が供給すれば足りる。
- 消費側は `@minecraft/*` を beta の版に合わせて入れること:
  `@minecraft/server 2.13.0-beta.1.26.70-stable` のように **exact 固定**
  （`^` を付けると別の版に飛ぶ）。
- peer 範囲では prerelease 版を正しく表現できず、beta ラインの exact
  固定と競合して npm の ERESOLVE になるため、peerDependencies は
  意図的に置いていない（過去に置いていたが除去した）。

## 型チェック
```
npm install
npm run check        # beta ライン（@minecraft/server 2.13.0-beta.1.26.70-stable の型で検証）
npm run check:tools  # 生成ツール
```

devDependencies で `@minecraft/server` / `@minecraft/server-ui` 自体を
beta 版に exact 固定しているので、そのまま正しい型で検証が回る。
beta の世代が上がったら devDependencies の版も一緒に上げること。
（消費側パックには devDependencies は入らないため、これはパック側に
影響しない）

## EventManager（src/core/EventManager/）
実装は stable リポジトリと同内容で1本。生成層（types / signals）だけが
API バージョンごとに違う。
パック側は beta エントリを import する:
- beta ライン: `@hosikuzu/shared/core/EventManager/beta`
  （stable エントリは `minecraft-script-shared` リポジトリ側にある）

### 生成層の運用ルール（過去の不整合の教訓）
- 生成物は **対象バージョンの d.ts から丸ごと再生成** する。一部だけ差し替えない
  （旧 stable は beta 由来の types と古い signals が混ざり、型と実行時が食い違った）。
- 生成ファイルのヘッダに **生成元 d.ts のバージョン** を残す。
- 生成スクリプトの穴（ShutdownBeforeEvent のような誤変換）は手修正に頼らず、
  `tools/generate-types-n-signals.ts` の例外表に codify する。
- beta の世代が上がったら `generated/beta/` を新しい d.ts から作り直し、タグを切る。

## beta ライン
対象: `@minecraft/server@2.13.0-beta.1.26.70-stable`（ゲーム 1.26.70 安定版
＋ Beta API のライン、対応する `@minecraft/server-ui` は
`2.5.0-beta.1.26.70-stable`）。

- EventManager の beta 生成層（`generated/beta/`）は、このバージョンの
  index.d.ts から再生成済みで、beta 型での検証（tsc 0 エラー）も通っている。
- Scheduler / CustomCommandManager も同じ beta 型で検証済み（0 エラー）。
  部品の実装は stable リポジトリと同内容で、beta 専用の分岐はない。
- 消費側（HSKZ-utilities 等）は beta エントリを import する:
  ```ts
  import { eventManager } from "@hosikuzu/shared/core/EventManager/beta";
  ```
- beta ライン向けタグは `v2.13.0-beta.1.26.70-2`（形式は「タグの付け方」参照。
  完全な版文字列 `2.13.0-beta.1.26.70-stable` は生成ファイルのヘッダに
  記録している）。
- パック側の devDependencies では beta を **exact に固定** すること
  （`^` を付けると別の版に飛ぶ）:
  `"@minecraft/server": "2.13.0-beta.1.26.70-stable"`

## Scheduler（src/core/Scheduler/）
tick 間隔ごとにコールバックを実行する簡易スケジューラ。元は HSKZ-utilities の
`scripts/core/Scheduler/main.js`。依存は `@minecraft/server` のみ。

```ts
import { TaskScheduler } from "@hosikuzu/shared/core/Scheduler";

const id = TaskScheduler.register(() => { /* 毎tick実行 */ });        // interval 省略時 = 1
const id2 = TaskScheduler.register(() => { /* 20tickごと */ }, 20);
TaskScheduler.delete(id); // 解除
```

※ import した時点で `system.runInterval` が回り始める（元の設計どおり）。

## CustomCommandManager（src/core/CustomCommandManager/）
カスタムコマンドの定義と登録。元は HSKZ-utilities の
`scripts/core/CustomCommandManager/`。

2027-01-01 に v2 構成へ分離した（**破壊的変更**）:
- `builder.ts` の `CustomCommandBuilder`: 定義の組み立て専用。
  `build()` で即時検証する。旧 `CustomCommandBuilder.prototype.register()`
  は廃止した。
- `manager.ts` の `CustomCommandManager`: `startup` 購読と一括登録。
  `register(builder)` / `registerAll(...builders)` で登録する。
- WIP だった `CustomCommandBuilderV2` の re-export も廃止した。

### 名前空間の渡し方（globalConfig 非依存）
元は pack 側の `globalConfig.NAME_SPACE` を読んでいたが、shared では
pack 側がエントリ冒頭で1回 `setCustomCommandNameSpace()` を呼んで渡す:

```ts
import {
  CustomCommandBuilder,
  CustomCommandManager,
  setCustomCommandNameSpace,
} from "@hosikuzu/shared/core/CustomCommandManager";

setCustomCommandNameSpace("hkutilv2"); // パックの名前空間

CustomCommandManager.register(
  new CustomCommandBuilder()
    .setName("mycommand") // → "hkutilv2:mycommand" として登録される
    .setDescription("説明")
    .setPermissionLevel(CommandPermissionLevel.GameDirectors)
    .string("text")
    .handler((origin, text) => CustomCommandBuilder.success(`got: ${text}`)),
);
```

- 名前空間を設定しないまま組み立てると名前が `":コマンド名"` になるので、
  コマンドを組み立てる前に必ず設定すること。
- デフォルト設定は元のまま: `cheatsRequired: true`
  （`CustomCommandConfig.defaultSettings`。Builder ごとに
  `.setCheatsRequired(false)` で上書きできる）。

## その他の core（2027-01-01 追加）
いずれも stable API のみ使用。サブパスから import する:
- `core/PlayerStore`: 退出時自動クリーンアップ付きプレイヤー状態ストア
  （`createPlayerStore` / `PlayerStore`）。
- `core/CooldownManager`: グローバル用 `CooldownManager` と
  PlayerStore ベースの `PlayerCooldown`。
- `core/ActionBarManager`: 優先度付き合成・一時メッセージ・競合ミュートを
  備えたアクションバー調停役（TaskScheduler + PlayerStore 依存）。

## utils（src/utils/）
`utils` ルートは Logger / Time / Common / Math / DynamicPropertyBuilder を
re-export する。TPS は import 時に `system.runInterval` が回り始める
副作用があるため、ルートには含めず `utils/TPS` サブパス専用。
各部品は `utils/Logger` 等のサブパスからも import できる。
