import { repoLink } from "../router/links";
import { navigate } from "../router/navigate";
import type { UserRepo } from "../types";
import { createElement } from "../utils/dom";

export function BranchSelect(repo: UserRepo, ref: string): HTMLElement {
  const select = createElement("select", {
    className:
      "rounded border border-slate-300 bg-white px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500",
    attrs: { "aria-label": "Branch" },
    children: repo.branches.map((branch) =>
      createElement("option", {
        text: branch.name,
        props: { value: branch.name, selected: branch.name === ref },
      }),
    ),
  });

  select.addEventListener("change", () => {
    navigate(repoLink(repo.owner, repo.name, { ref: select.value }));
  });

  return select;
}
