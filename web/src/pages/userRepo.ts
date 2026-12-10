import { ApiError, getCommits, getRepo, getTree } from "../api";
import { EmptyRepo } from "../components/emptyRepo";
import { FileBrowser } from "../components/fileBrowser";
import { TreeRow } from "../components/fileTree";
import { RepoHeader } from "../components/repoHeader";
import type { UserRepo } from "../types";
import { createElement } from "../utils/dom";
import { renderInlineError } from "./error";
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
        : renderInlineError(error),
    );
    return;
  }

  page.replaceChildren(RepoView(repo, ref || repo.default_branch, path));
}

function RepoView(repo: UserRepo, ref: string, path: string): HTMLElement {
  const loadLatest = async () =>
    (await getCommits(repo.owner, repo.name, ref, path, 1))[0];

  return createElement("div", {
    className: "space-y-6",
    children: [
      RepoHeader(repo),
      repo.empty
        ? EmptyRepo(repo)
        : FileBrowser(repo, ref, path, loadTree, loadLatest),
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
