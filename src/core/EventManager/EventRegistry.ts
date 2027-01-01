// EventRegistry: EventManager の実装本体（@minecraft/server のバージョンに依存しない層）
//
// 元: scripts/core/EventManager/main.js の EventRegistry クラス。
// stable 版（HSKZ-spectating / Siege-Addon-static）と beta 版（hosikuzu-utilities-v2）で
// ロジックは完全に同一だった（差分はインデント・セミコロン等の整形のみ）ため、
// そのまま一本化した。元のコメントは極力残してある。
// なお stable / beta は 2026-12-04 にリポジトリを分離した（stable =
// minecraft-script-shared、beta = minecraft-beta-script-shared）。このファイルの
// ようなライン非依存の実装は両リポジトリに同内容が存在する。

/**
 * ゲーム側シグナルの最小構造。
 * 本物のシグナル型（～BeforeEventSignal / ～AfterEventSignal）は
 * subscribe の追加引数や戻り値を持つことがあるが、ここで必要なのはこの2メソッドだけ。
 */
export interface SignalLike<TEvent> {
  subscribe(callback: (event: TEvent) => void): void;
  unsubscribe(callback: (event: TEvent) => void): void;
}

/** イベント名 → シグナルの対応表（生成層の signals がこの形で提供する） */
export type SignalMap<T extends object> = {
  [K in keyof T]: SignalLike<T[K]>;
};

interface Handler {
  id: number;
  priority: number;
  // 元実装が any[] で保持していた箇所。登録時の型は on() の引数で担保し、
  // 内部保持は元の設計どおり緩く持つ。
  callback: (event: any) => void;
}

export interface OnOptions {
  priority?: number;
}

export class EventRegistry<T extends object> {
  private id = 0;
  private readonly events = new Map<keyof T, Handler[]>();
  /** handlerId → eventName の逆引き（off() を O(1) 化） */
  private readonly handlerIndex = new Map<number, keyof T>();
  /** 本物のAPIに渡したコールバックを保持（unsubscribe用） */
  private readonly subscriptions = new Map<keyof T, (event: any) => void>();

  constructor(private readonly signals: SignalMap<T>) {}

  on<K extends keyof T>(
    eventName: K,
    callback: (event: T[K]) => void,
    options: OnOptions = {},
  ): number {
    const handler: Handler = {
      id: ++this.id,
      priority: options.priority ?? 0,
      callback,
    };

    let list = this.events.get(eventName);
    if (!list) {
      list = [];
      this.events.set(eventName, list);
    }

    list.push(handler);
    list.sort((a, b) => b.priority - a.priority);
    this.handlerIndex.set(handler.id, eventName);

    // ★ まだ本物のAPIを購読していなければ、このタイミングでsubscribeする
    if (!this.subscriptions.has(eventName)) {
      const signal = this.signals[eventName];
      if (signal) {
        const wrapperCallback = (event: T[K]) => this.emit(eventName, event);
        signal.subscribe(wrapperCallback);
        this.subscriptions.set(eventName, wrapperCallback);
      } else {
        console.error(`[EventManager] ${String(eventName)} is undefined`);
      }
    }

    return handler.id;
  }

  emit<K extends keyof T>(eventName: K, event: T[K]): void {
    const list = this.events.get(eventName);
    if (!list) return;

    // emit実行中にoff()で配列が変わっても安全なようにコピーを回す
    for (const handler of [...list]) {
      try {
        handler.callback(event);
      } catch (e) {
        console.error(`[EventManager] Handler error in ${String(eventName)}:`, e);
      }
    }
  }

  off(handlerId: number): void {
    const eventName = this.handlerIndex.get(handlerId);
    if (eventName === undefined) return;
    this.handlerIndex.delete(handlerId);

    const list = this.events.get(eventName);
    if (!list) return;

    const index = list.findIndex((h) => h.id === handlerId);
    if (index === -1) return;

    list.splice(index, 1);

    // ★ 登録数が0になったら、本物のAPIもunsubscribeして負荷をゼロに戻す
    if (list.length === 0) {
      this.events.delete(eventName);
      const wrapperCallback = this.subscriptions.get(eventName);
      const signal = this.signals[eventName];
      if (signal && wrapperCallback) {
        signal.unsubscribe(wrapperCallback);
      }
      this.subscriptions.delete(eventName);
    }
  }
}
