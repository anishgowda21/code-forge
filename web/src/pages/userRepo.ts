import { ApiError, getRepo, getTree } from "../api";
import { EmptyRepo } from "../components/emptyRepo";
import { RepoHeader } from "../components/repoHeader";
import { repoLink } from "../router/links";
import { navigate } from "../router/navigate";
import type { RefTreeEntry, UserRepo } from "../types";
import { formatSize } from "../utils";
import { createElement } from "../utils/dom";
import { renderError, renderInlineError } from "./error";
import { renderNotFound } from "./notfound";

export function renderUserRepo(
  params: Record<string, string>,
  query: URLSearchParams,
): HTMLElement {
  const page = createElement("section", {
    className: "mx-auto max-w-3xl px-4 py-8",
    children: [
      createElement("p", {
        className: "text-slate-500",
        text: "Loading...",
      }),
    ],
  });

  load(
    page,
    params.username,
    params.repo,
    query.get("ref") ?? "",
    query.get("path") ?? "",
  );
  return page;
}

async function load(
  page: HTMLElement,
  username: string,
  repoName: string,
  ref: string,
  path: string,
) {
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

  page.replaceChildren(RepoView(repo, ref || repo.default_branch, path));
}

function RepoView(repo: UserRepo, ref: string, path: string): HTMLElement {
  return createElement("div", {
    className: "space-y-6",
    children: [
      RepoHeader(repo),
      repo.empty ? EmptyRepo(repo) : FileBrowser(repo, ref, path),
    ],
  });
}

function FileBrowser(repo: UserRepo, ref: string, path: string): HTMLElement {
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
        children: [list],
      }),
    ],
  });
}

async function loadTree(
  list: HTMLElement,
  repo: UserRepo,
  ref: string,
  path: string,
) {
  try {
    const tree = await getTree(repo.owner, repo.name, ref, path);

    if (tree.entries.length === 0) {
      list.replaceChildren(
        createElement("p", {
          className: "px-4 py-3 text-slate-500",
          text: "This directory is empty.",
        }),
      );
      return;
    }

    list.replaceChildren(
      createElement("ul", {
        className: "divide-y divide-slate-200",
        children: tree.entries.map((entry) => TreeRow(repo, ref, path, entry)),
      }),
    );
  } catch (error) {
    list.replaceChildren(renderInlineError(error));
  }
}

function TreeRow(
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
            text: entry.type === "dir" ? "▸" : "·",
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

function Breadcrumbs(repo: UserRepo, ref: string, path: string): HTMLElement {
  const segments = path ? path.split("/") : [];

  const crumb = (label: string, crumbPath: string, current: boolean) =>
    current
      ? createElement("span", {
          className: "font-semibold text-slate-900",
          text: label,
        })
      : createElement("a", {
          className: "text-blue-600 hover:underline",
          text: label,
          props: {
            href: repoLink(repo.owner, repo.name, { ref, path: crumbPath }),
          },
        });

  const children: (Node | string)[] = [
    crumb(repo.name, "", segments.length === 0),
  ];

  segments.forEach((segment, i) => {
    const crumbPath = segments.slice(0, i + 1).join("/");
    children.push(
      createElement("span", { className: "text-slate-400", text: "/" }),
      crumb(segment, crumbPath, i === segments.length - 1),
    );
  });

  return createElement("nav", {
    className: "flex flex-wrap items-center gap-1.5 text-sm",
    children,
  });
}

function BranchSelect(repo: UserRepo, ref: string): HTMLElement {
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

  // switching branch resets the path, since the folder may not exist on the other branch
  select.addEventListener("change", () => {
    navigate(repoLink(repo.owner, repo.name, { ref: select.value }));
  });

  return select;
}
