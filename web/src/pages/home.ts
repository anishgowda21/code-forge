import { getUserRepos } from "../api";
import { openCreateRepoDialog } from "../components/createRepoDailog";
import { RepoList } from "../components/repoList";
import { getUser } from "../state";
import { createElement } from "../utils/dom";

const PAGE_SIZE = 20;

export function renderHome(): HTMLElement {
  const user = getUser();

  if (!user) {
    return createElement("div", {
      className: "mx-auto max-w-3xl space-y-3 px-4 py-8",
      children: [
        createElement("h1", {
          className: "text-3xl font-bold text-slate-900",
          text: "Welcome to Code Forge",
        }),
        createElement("p", {
          className: "text-slate-600",
          children: [
            createElement("a", {
              className: "text-blue-600 hover:underline",
              text: "Log in",
              props: { href: "#/login" },
            }),
            " or ",
            createElement("a", {
              className: "text-blue-600 hover:underline",
              text: "sign up",
              props: { href: "#/signup" },
            }),
            " to create repositories.",
          ],
        }),
      ],
    });
  }

  const newRepo = createElement("button", {
    className:
      "rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700",
    text: "New repository",
    props: { type: "button" },
  });
  newRepo.addEventListener("click", () => openCreateRepoDialog(user.username));

  const loadPage = (offset: number) =>
    getUserRepos(user.username, PAGE_SIZE + 1, offset);

  return createElement("section", {
    className: "mx-auto max-w-3xl space-y-4 px-4 py-8",
    children: [
      createElement("div", {
        className: "flex items-center justify-between",
        children: [
          createElement("h1", {
            className: "text-2xl font-semibold text-slate-900",
            text: "Your repositories",
          }),
          newRepo,
        ],
      }),
      RepoList(
        PAGE_SIZE,
        loadPage,
        "No repositories yet. Create your first one.",
      ),
    ],
  });
}
