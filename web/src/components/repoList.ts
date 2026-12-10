import { repoLink } from "../router/links";
import type { Repo } from "../types";
import { timeAgo } from "../utils";
import { createElement } from "../utils/dom";

export function RepoList(
  pageSize: number,
  loadPage: (offset: number) => Promise<Repo[]>,
  emptyText: string,
): HTMLElement {
  let offset = 0;

  const list = createElement("ul", { className: "divide-y divide-slate-200" });
  const status = createElement("p", {
    className: "px-4 py-3 text-center text-sm text-slate-500",
  });
  const more = createElement("button", {
    className:
      "hidden w-full px-4 py-3 text-sm text-blue-600 hover:bg-slate-50 disabled:opacity-50",
    text: "Load more",
    props: { type: "button" },
  });

  async function loadMore() {
    more.disabled = true;
    status.textContent = offset === 0 ? "Loading..." : "";
    try {
      const rows = await loadPage(offset);
      list.append(...rows.slice(0, pageSize).map(RepoRow));
      offset += pageSize;

      status.textContent = list.childElementCount === 0 ? emptyText : "";
      more.classList.toggle("hidden", rows.length <= pageSize);
    } catch (err) {
      status.textContent =
        err instanceof Error ? err.message : "Something went wrong";
    } finally {
      more.disabled = false;
    }
  }

  more.addEventListener("click", loadMore);
  loadMore();

  return createElement("div", {
    className: "overflow-hidden rounded-lg border border-slate-200",
    children: [list, status, more],
  });
}

function RepoRow(repo: Repo): HTMLElement {
  return createElement("li", {
    className: "flex items-center justify-between gap-4 px-4 py-3",
    children: [
      createElement("a", {
        className: "font-medium text-blue-600 hover:underline",
        text: repo.name,
        props: { href: repoLink(repo.owner, repo.name) },
      }),
      createElement("span", {
        className: "shrink-0 text-xs text-slate-500",
        text: `Created ${timeAgo(repo.created_at)}`,
        props: { title: new Date(repo.created_at).toLocaleString() },
      }),
    ],
  });
}
