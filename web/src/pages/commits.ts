import { ApiError, getCommits, getRepo } from "../api";
import { CommitList } from "../components/commitList";
import { RepoHeader } from "../components/repoHeader";
import { repoLink } from "../router/links";
import type { UserRepo } from "../types";
import { createElement } from "../utils/dom";
import { renderError } from "./error";
import { renderNotFound } from "./notfound";

const PAGE_SIZE = 30;

export function renderCommits(
  params: Record<string, string>,
  query: URLSearchParams,
): HTMLElement {
  const page = createElement("section", {
    className: "mx-auto max-w-3xl px-4 py-8",
    children: [
      createElement("p", { className: "text-slate-500", text: "Loading..." }),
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
  const loadPage = (offset: number) =>
    getCommits(username, name, effectiveRef, path, PAGE_SIZE + 1, offset);

  page.replaceChildren(
    createElement("div", {
      className: "space-y-4",
      children: [
        RepoHeader(repo),
        createElement("div", {
          className: "flex items-center justify-between text-sm",
          children: [
            createElement("h2", {
              className: "font-semibold text-slate-700",
              text: path
                ? `History for ${path} on ${effectiveRef}`
                : `Commits on ${effectiveRef}`,
            }),
            createElement("a", {
              className: "text-blue-600 hover:underline",
              text: "Back to code",
              props: { href: repoLink(username, name, { ref: effectiveRef }) },
            }),
          ],
        }),
        CommitList(PAGE_SIZE, loadPage),
      ],
    }),
  );
}
