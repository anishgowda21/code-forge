import { ApiError, getRepo } from "../api";
import { EmptyRepo } from "../components/emptyRepo";
import { RepoHeader } from "../components/repoHeader";
import type { UserRepo } from "../types";
import { createElement } from "../utils/dom";
import { renderError } from "./error";
import { renderNotFound } from "./notfound";

export function renderUserRepo(params: Record<string, string>): HTMLElement {
  const page = createElement("section", {
    className: "mx-auto max-w-3xl px-4 py-8",
    children: [
      createElement("p", {
        className: "text-slate-500",
        text: "Loading...",
      }),
    ],
  });

  load(page, params.username, params.repo);
  return page;
}

async function load(page: HTMLElement, username: string, repoName: string) {
  let repo: UserRepo;

  try {
    repo = await getRepo(username, repoName);
  } catch (error) {
    page.replaceChildren(
      error instanceof ApiError && error.status === 404
        ? renderNotFound()
        : renderError(error),
    );
    return;
  }

  page.replaceChildren(RepoView(repo));
}

function RepoView(repo: UserRepo): HTMLElement {
  return createElement("div", {
    className: "space-y-6",
    children: [
      RepoHeader(repo),
      repo.empty ? EmptyRepo(repo) : BranchList(repo),
    ],
  });
}

function BranchList(repo: UserRepo): HTMLElement {
  const rows = repo.branches.map((branch) =>
    createElement("li", {
      className: "flex items-center justify-between px-4 py-3",
      children: [
        createElement("div", {
          className: "flex items-center gap-2",
          children: [
            createElement("span", {
              className: "font-medium text-slate-900",
              text: branch.name,
            }),
            branch.name === repo.default_branch
              ? createElement("span", {
                  className:
                    "rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700",
                  text: "default",
                })
              : "",
          ],
        }),
        createElement("code", {
          className: "font-mono text-sm text-slate-500",
          text: branch.commit.slice(0, 7),
        }),
      ],
    }),
  );

  return createElement("div", {
    className: "space-y-2",
    children: [
      createElement("h2", {
        className: "text-sm font-semibold text-slate-700",
        text: `Branches (${repo.branches.length})`,
      }),
      createElement("ul", {
        className:
          "divide-y divide-slate-200 rounded-lg border border-slate-200",
        children: rows,
      }),
    ],
  });
}
