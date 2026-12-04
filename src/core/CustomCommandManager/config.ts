// CustomCommandManager の設定。
//
// 元（hosikuzu-utilities-v2 の config.js）は pack 側の globalConfig を
// import して NAME_SPACE を受け取っていた。shared では globalConfig 非依存に
// するため、名前空間は pack 側が setCustomCommandNameSpace() で渡す形に変えた。
// 渡し方は README の CustomCommandManager の節を参照。
// defaultSettings は元のまま（cheatsRequired: true）。

export interface CustomCommandConfigData {
  /** コマンド名の名前空間（"名前空間:コマンド名" の前半） */
  NAME_SPACE: string;
  defaultSettings: {
    cheatsRequired: boolean;
  };
}

export const CustomCommandConfig: CustomCommandConfigData = {
  // pack 側が setCustomCommandNameSpace() で設定するまで空。
  // 未設定のままコマンドを組み立てると名前が ":コマンド名" になってしまうので、
  // パックのエントリ冒頭で必ず設定すること。
  NAME_SPACE: "",
  defaultSettings: {
    cheatsRequired: true,
  },
};

/**
 * コマンドの名前空間を設定する。
 * パックのエントリ冒頭、コマンドを組み立てる前に1回呼ぶ。
 * @param nameSpace 例: "hkutilv2"
 */
export function setCustomCommandNameSpace(nameSpace: string): void {
  CustomCommandConfig.NAME_SPACE = nameSpace;
}
