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
    const safeInterval = Number.isFinite(interval)
      ? Math.max(1, Math.floor(interval))
      : 1;
    const task: Task = {
      id: ++nextId,
      callback,
    };

    let list = TaskScheduler.tasks.get(safeInterval);
    if (!list) {
      list = [];
      TaskScheduler.tasks.set(safeInterval, list);
    }

    list.push(task);

    return task.id;
  }

  /**
   * タスクを削除する
   * @param id タスクID
   */
  static delete(id: number): void {
    for (const [interval, list] of TaskScheduler.tasks) {
      const index = list.findIndex((t) => t.id === id);

      if (index !== -1) {
        list.splice(index, 1);
        if (list.length === 0) {
          TaskScheduler.tasks.delete(interval);
        }
        return;
      }
    }
  }
}

system.runInterval(() => {
  for (const [interval, tasks] of [...TaskScheduler.tasks]) {
    if (system.currentTick % interval !== 0) continue;

    for (const task of [...tasks]) {
      try {
        task.callback();
      } catch (e) {
        console.error(`[TaskScheduler] Task ${task.id} failed:`, e);
      }
    }
  }
});
