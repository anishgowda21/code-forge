import { repoLink } from "../router/links";
import type { Commit, UserRepo } from "../types";
import { createElement } from "../utils/dom";
import { BranchSelect } from "./branchSelect";
import { Breadcrumbs } from "./breadCrumbs";
import { LatestCommit } from "./latestCommit";

export function RepoContent(
  repo: UserRepo,
  ref: string,
  path: string,
  loadCommit: () => Promise<Commit | undefined>,
  body: HTMLElement,
): HTMLElement {
  const historyHref = repoLink(repo.owner, repo.name, {
    kind: "commits",
    ref,
    path,
  });
  return createElement("div", {
    className: "space-y-3",
    children: [
      createElement("div", {
        className: "flex items-center justify-between gap-4",
        children: [Breadcrumbs(repo, ref, path), BranchSelect(repo, ref)],
      }),
      createElement("div", {
        className: "overflow-hidden rounded-lg border border-slate-200",
        children: [LatestCommit(loadCommit, historyHref), body],
      }),
    ],
  });
}
