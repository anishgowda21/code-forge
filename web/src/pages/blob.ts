import { ApiError, getBlob, getCommits, getRepo } from "../api";
import { BlobView } from "../components/blobView";
import { Breadcrumbs } from "../components/breadCrumbs";
import { RepoContent } from "../components/repoContent";
import { RepoHeader } from "../components/repoHeader";
import type { UserRepo, Blob } from "../types";
import { createElement } from "../utils/dom";
import { renderError, renderInlineError } from "./error";
import { renderNotFound } from "./notfound";

export function renderBlob(
  params: Record<string, string>,
  query: URLSearchParams,
): HTMLElement {
  const page = createElement("section", {
    className: "mx-auto max-w-5xl px-4 py-8",
    children: [
      createElement("p", { className: "text-slate-500", text: "Loading..." }),
    ],
  });

  loadBlob(
    page,
    params.username,
    params.repo,
    query.get("ref") ?? "",
    query.get("path") ?? "",
  );
  return page;
}

async function loadBlob(
  page: HTMLElement,
  username: string,
  name: string,
  ref: string,
  path: string,
) {
  let repo: UserRepo;

  try {
    repo = await getRepo(username, name);
  } catch (err) {
    page.replaceChildren(
      err instanceof ApiError && err.status === 404
        ? renderNotFound()
        : renderError(err),
    );
    return;
  }

  const effectiveRef = ref || repo.default_branch;

  const body = createElement("div", {
    children: [
      createElement("p", {
        className: "px-4 py-6 text-center text-sm text-slate-500",
        text: "Loading...",
      }),
    ],
  });
  fillBlob(body, username, name, effectiveRef, path);

  const loadCommit = async () =>
    (await getCommits(repo.owner, repo.name, effectiveRef, path, 1))[0];

  page.replaceChildren(
    createElement("div", {
      className: "space-y-4",
      children: [
        RepoHeader(repo),
        RepoContent(repo, effectiveRef, path, loadCommit, body),
      ],
    }),
  );
}

async function fillBlob(
  body: HTMLElement,
  username: string,
  name: string,
  ref: string,
  path: string,
) {
  try {
    body.replaceChildren(BlobView(await getBlob(username, name, ref, path)));
  } catch (err) {
    body.replaceChildren(renderInlineError(err));
  }
}
