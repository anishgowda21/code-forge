import type { Commit, UserRepo } from "../types";
import { createElement } from "../utils/dom";
import { RepoContent } from "./repoContent";

export function FileBrowser(
  repo: UserRepo,
  ref: string,
  path: string,
  loadTree: (
    list: HTMLElement,
    repo: UserRepo,
    ref: string,
    path: string,
  ) => void,
  loadCommit: () => Promise<Commit | undefined>,
): HTMLElement {
  const list = createElement("div", {
    children: [
      createElement("p", {
        className: "px-4 py-3 text-slate-500",
        text: "Loading...",
      }),
    ],
  });

  loadTree(list, repo, ref, path);

  return RepoContent(repo, ref, path, loadCommit, list);
}
