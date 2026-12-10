import type { Commit } from "../types";
import { createElement } from "../utils/dom";
import { timeAgo } from "../utils";

export function LatestCommit(
  loadCommit: () => Promise<Commit | undefined>,
  historyHref: string,
): HTMLElement {
  const bar = createElement("div", {
    className:
      "hidden items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-4 py-2 text-sm",
  });

  load(bar, loadCommit, historyHref);
  return bar;
}

async function load(
  bar: HTMLElement,
  loadCommit: () => Promise<Commit | undefined>,
  historyHref: string,
) {
  try {
    const commit = await loadCommit();
    if (!commit) {
      bar.remove();
      return;
    }

    bar.replaceChildren(
      createElement("div", {
        className: "flex min-w-0 items-center gap-2",
        children: [
          createElement("span", {
            className: "font-medium text-slate-900",
            text: commit.author,
          }),
          createElement("span", {
            className: "truncate text-slate-600",
            text: commit.message.split("\n")[0],
          }),
        ],
      }),
      createElement("div", {
        className: "flex shrink-0 items-center gap-3 text-xs text-slate-500",
        children: [
          createElement("code", {
            className: "font-mono",
            text: commit.sha.slice(0, 7),
          }),
          createElement("span", {
            text: timeAgo(commit.authored_at),
            props: { title: new Date(commit.authored_at).toLocaleString() },
          }),
          createElement("a", {
            className: "text-blue-600 hover:underline",
            text: "History",
            props: { href: historyHref },
          }),
        ],
      }),
    );
    bar.classList.remove("hidden");
    bar.classList.add("flex");
  } catch {
    bar.remove();
  }
}
