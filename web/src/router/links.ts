export function repoLink(
  owner: string,
  repo: string,
  opts: { kind?: "tree" | "blob"; ref?: string; path?: string } = {},
): string {
  const base = `#/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  const query = new URLSearchParams();

  if (opts.ref) query.set("ref", opts.ref);
  if (opts.path) query.set("path", opts.path);

  const qs = query.toString();
  const route = opts.kind === "blob" ? `${base}/blob` : base;
  return qs ? `${route}?${qs}` : route;
}
