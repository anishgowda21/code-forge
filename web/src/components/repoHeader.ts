import type { UserRepo } from "../types";
import { createElement } from "../utils/dom";

export function RepoHeader(repo: UserRepo): HTMLElement {
  return createElement("div", {
    className: "border-b border-slate-200 pb-4",
    children: [
      createElement("h1", {
        className: "text-2xl text-slate-900",
        children: [
          createElement("a", {
            className: "text-slate-500 hover:text-blue-600 hover:underline",
            text: repo.owner,
            props: { href: `#/${encodeURIComponent(repo.owner)}` },
          }),
          " / ",
          createElement("span", {
            className: "font-semibold",
            text: repo.name,
          }),
        ],
      }),
    ],
  });
}
