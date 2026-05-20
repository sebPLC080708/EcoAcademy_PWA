function snakeToCamel(key) {
  return key.replace(/(_\w)/g, (match) => match[1].toUpperCase());
}

function transformKeys(value) {
  if (Array.isArray(value)) return value.map(transformKeys);
  if (value instanceof Date) return value;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        snakeToCamel(k),
        transformKeys(v),
      ]),
    );
  }
  return value;
}

export function camelCaseMiddleware(req, res, next) {
  const originalJson = res.json.bind(res);
  res.json = function (data) {
    return originalJson(transformKeys(data));
  };
  next();
}
