let LOG_PREFIX = "HSKZ-LOGGER";

export const Logger = {
  info: (...args: unknown[]) => {
    console.log(LOG_PREFIX, ...args);
  },
  warn: (...args: unknown[]) => {
    console.warn(LOG_PREFIX, ...args);
  },
  error: (...args: unknown[]) => {
    console.error(LOG_PREFIX, ...args);
  },
};

/**
 * ログ出力時のプレフィックスを設定する。
 */
export const setLoggerLogPrefix = (logPrefix: string): void => {
  LOG_PREFIX = logPrefix;
};

/**
 * ゲーム内メッセージを構築する
 */
export const messageBuilder = (content: string, sender = "SYSTEM"): string => {
  return `§e${sender} §8| §r${content}`;
};
