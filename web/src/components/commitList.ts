import type { Commit } from "../types";
import { createElement } from "../utils/dom";
import { timeAgo } from "../utils";

export function CommitList(
  pageSize: number,
  loadPage: (offset: number) => Promise<Commit[]>,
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
      // the page asks for pageSize + 1; the extra row only tells us there is a next page
      const rows = await loadPage(offset);
      list.append(...rows.slice(0, pageSize).map(CommitRow));
      offset += pageSize;

      status.textContent =
        list.childElementCount === 0 ? "No commits found." : "";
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

function CommitRow(commit: Commit): HTMLElement {
  return createElement("li", {
    className: "flex items-center justify-between gap-4 px-4 py-3 text-sm",
    children: [
      createElement("div", {
        className: "min-w-0",
        children: [
          createElement("p", {
            className: "truncate font-medium text-slate-900",
            text: commit.message.split("\n")[0],
          }),
          createElement("p", {
            className: "text-xs text-slate-500",
            text: `${commit.author} committed ${timeAgo(commit.authored_at)}`,
            props: { title: new Date(commit.authored_at).toLocaleString() },
          }),
        ],
      }),
      createElement("code", {
        className: "shrink-0 font-mono text-xs text-slate-500",
        text: commit.sha.slice(0, 7),
      }),
    ],
  });
}
