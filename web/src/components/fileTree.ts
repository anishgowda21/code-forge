import { repoLink } from "../router/links";
import type { RefTreeEntry, UserRepo } from "../types";
import { formatSize } from "../utils";
import { createElement } from "../utils/dom";
import { FileIcon, FolderIcon } from "./icons";

export function TreeRow(
  repo: UserRepo,
  ref: string,
  dir: string,
  entry: RefTreeEntry,
): HTMLElement {
  const fullPath = dir ? `${dir}/${entry.name}` : entry.name;

  const href =
    entry.type == "dir"
      ? repoLink(repo.owner, repo.name, { ref, path: fullPath })
      : entry.type === "submodule"
        ? null
        : repoLink(repo.owner, repo.name, {
            kind: "blob",
            ref,
            path: fullPath,
          });

  const name = href
    ? createElement("a", {
        className: "text-slate-900 hover:text-blue-600 hover:underline",
        text: entry.name,
        props: { href },
      })
    : createElement("span", { className: "text-slate-500", text: entry.name });

  return createElement("li", {
    className: "flex items-center justify-between px-4 py-2 text-sm",
    children: [
      createElement("div", {
        className: "flex items-center gap-2",
        children: [
          createElement("span", {
            className:
              entry.type === "dir" ? "text-blue-500" : "text-slate-400",
            children: [
              entry.type === "dir"
                ? FolderIcon("h-4 w-4 text-blue-500")
                : FileIcon("h-4 w-4 text-slate-400"),
            ],
          }),
          name,
        ],
      }),
      createElement("span", {
        className: "text-xs text-slate-500",
        text:
          entry.type === "file" && entry.size !== undefined
            ? formatSize(entry.size)
            : "",
      }),
    ],
  });
}
