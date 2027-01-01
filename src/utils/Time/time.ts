const getJST = (date = new Date()): Date =>
  new Date(date.getTime() + 9 * 60 * 60 * 1000);

const formatDate = (formatStr: string, date = new Date()): string => {
  const jst = getJST(date);
  const pad = (n: number, len = 2): string => String(n).padStart(len, "0");
  const tokens: Record<string, string> = {
    YYYY: String(jst.getUTCFullYear()),
    YY: String(jst.getUTCFullYear()).slice(-2),
    MM: pad(jst.getUTCMonth() + 1),
    M: String(jst.getUTCMonth() + 1),
    DD: pad(jst.getUTCDate()),
    D: String(jst.getUTCDate()),
    HH: pad(jst.getUTCHours()),
    H: String(jst.getUTCHours()),
    mm: pad(jst.getUTCMinutes()),
    m: String(jst.getUTCMinutes()),
    ss: pad(jst.getUTCSeconds()),
    s: String(jst.getUTCSeconds()),
    SSS: pad(jst.getUTCMilliseconds(), 3),
  };
  const pattern = /YYYY|YY|MM|M|DD|D|HH|H|mm|m|ss|s|SSS/g;
  return formatStr.replace(pattern, (match) => tokens[match]);
};
const getStandardFormattedDate = formatDate.bind(null, "YYYY/MM/DD HH:mm:ss.SSS");
const getStandardFormattedTime = formatDate.bind(null, "HH:mm:ss");

export { getJST, formatDate, getStandardFormattedDate, getStandardFormattedTime };
