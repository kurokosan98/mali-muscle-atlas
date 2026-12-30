// 定位示意图的键计算：对一组肌肉 id 排序去重后做 FNV-1a 哈希，映射到 public/img/locator/s-<hash>.webp
// （图片与 locatorMap.js 由 tools/capture-locators.mjs 生成）
export function locatorHash(ids) {
  const s = [...new Set(ids || [])].filter(Boolean).sort().join(',');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return ('0000000' + h.toString(16)).slice(-8);
}
