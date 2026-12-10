import type { Commit, UserRepo } from "../types";
import { createElement } from "../utils/dom";
import { BranchSelect } from "./branchSelect";
import { Breadcrumbs } from "./breadCrumbs";
import { LatestCommit } from "./latestCommit";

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

  return createElement("div", {
    className: "space-y-3",
    children: [
      createElement("div", {
        className: "flex items-center justify-between gap-4",
        children: [Breadcrumbs(repo, ref, path), BranchSelect(repo, ref)],
      }),
      createElement("div", {
        className: "overflow-hidden rounded-lg border border-slate-200",
        children: [LatestCommit(loadCommit), list],
      }),
    ],
  });
}
