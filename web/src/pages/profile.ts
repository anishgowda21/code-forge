import { getUserRepos } from "../api";
import { RepoList } from "../components/repoList";
import { createElement } from "../utils/dom";

const PAGE_SIZE = 20;

export function renderProfile(params: Record<string, string>): HTMLElement {
  const { username } = params;

  const loadPage = (offset: number) =>
    getUserRepos(username, PAGE_SIZE + 1, offset);

  return createElement("section", {
    className: "mx-auto max-w-3xl px-4 py-8 space-y-4",
    children: [
      createElement("h1", {
        className: "text-2xl font-semibold text-slate-900",
        text: username,
      }),
      createElement("h2", {
        className: "text-sm font-semibold text-slate-700",
        text: "Repositories",
      }),
      RepoList(PAGE_SIZE, loadPage, "No repositories yet."),
    ],
  });
}
