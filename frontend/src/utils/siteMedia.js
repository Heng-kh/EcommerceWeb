export function resolveMediaUrl(url, version) {
  if (!url) return "";

  const resolved = url.startsWith("http") ? url : url;
  if (!version) return resolved;

  const separator = resolved.includes("?") ? "&" : "?";
  return `${resolved}${separator}v=${version}`;
}

export function mediaMapFromList(items = []) {
  return items.reduce((map, item) => {
    map[item.key] = item;
    return map;
  }, {});
}
