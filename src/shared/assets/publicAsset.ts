const absoluteUrlPattern = /^(?:[a-z]+:)?\/\//i;

export const publicAsset = (path: string) => {
  if (!path || typeof path !== "string") {
    return "";
  }

  if (absoluteUrlPattern.test(path) || path.startsWith("data:")) {
    return path;
  }

  const base = import.meta.env.BASE_URL.endsWith("/")
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;

  return `${base}${path.replace(/^\//, "")}`;
};
