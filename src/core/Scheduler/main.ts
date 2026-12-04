// TaskScheduler: tick 間隔ごとにコールバックを実行する簡易スケジューラ。
//
// 元: hosikuzu-utilities-v2 の scripts/core/Scheduler/main.js。
// 依存は @minecraft/server のみ。モジュールを読み込んだ時点で
// system.runInterval が回り始める設計も元のまま。

import { system } from "@minecraft/server";

export interface Task {
  id: number;
  callback: () => void;
}

let nextId = 0;

export class TaskScheduler {
  static tasks: Map<number, Task[]> = new Map();

  /**
   * タスクを登録する
   * @param callback 実行するコールバック
   * @param interval tick間隔（デフォルト 1）
   * @returns タスクID
   */
  static register(callback: () => void, interval = 1): number {
    const task: Task = {
      id: ++nextId,
      callback,
    };

    if (!TaskScheduler.tasks.has(interval)) {
      TaskScheduler.tasks.set(interval, []);
    }

    TaskScheduler.tasks.get(interval)?.push(task);

    return nextId;
  }

  /**
   * タスクを削除する
   * @param id タスクID
   */
  static delete(id: number): void {
    for (const list of TaskScheduler.tasks.values()) {
      const index = list.findIndex((t) => t.id === id);

      if (index !== -1) {
        list.splice(index, 1);
        return;
      }
    }
  }
}

system.runInterval(() => {
  for (const [interval, tasks] of TaskScheduler.tasks) {
    if (system.currentTick % interval !== 0) continue;

    for (const task of tasks) {
      try {
        task.callback();
      } catch (e) {
        console.error(`[TaskScheduler] Task ${task.id} failed:`, e);
      }
    }
  }
});
