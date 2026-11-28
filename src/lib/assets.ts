const basePath = process.env.NODE_ENV === "production" ? "/treat" : "";

export function withBasePath(path: string): string {
  if (/^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(path)) return path;

  const normalizedPath = `/${path.replace(/^\/+/, "")}`;
  if (!basePath || normalizedPath === basePath || normalizedPath.startsWith(`${basePath}/`)) {
    return normalizedPath;
  }

  return normalizedPath === "/" ? `${basePath}/` : `${basePath}${normalizedPath}`;
}
