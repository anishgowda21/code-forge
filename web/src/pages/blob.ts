import { ApiError, getBlob, getRepo } from "../api";
import { BlobView } from "../components/blobView";
import { Breadcrumbs } from "../components/breadCrumbs";
import { RepoHeader } from "../components/repoHeader";
import type { UserRepo, Blob } from "../types";
import { createElement } from "../utils/dom";
import { renderInlineError } from "./error";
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
  let blob: Blob;

  try {
    repo = await getRepo(username, name);
    const effectiveRef = ref || repo.default_branch;
    blob = await getBlob(username, name, ref, path);
    ref = effectiveRef;
  } catch (err) {
    page.replaceChildren(
      err instanceof ApiError && err.status === 404
        ? renderNotFound()
        : renderInlineError(err),
    );
    return;
  }

  page.replaceChildren(
    createElement("div", {
      className: "space-y-4",
      children: [
        RepoHeader(repo),
        Breadcrumbs(repo, ref, path),
        BlobView(blob),
      ],
    }),
  );
}
