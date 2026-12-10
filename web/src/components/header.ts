import type { User } from "../types";
import { createElement } from "../utils/dom";
import { openCreateRepoDialog } from "./createRepoDailog";
import { PlusIcon } from "./icons";

export function AppHeader(
  user: User | null,
  onLogout: () => void,
): HTMLElement {
  const header = createElement("header", {
    className: "flex items-center justify-between px-6 py-3 border-b",
  });

  const title = createElement("a", {
    className: "text-xl font-bold",
    text: "Code Forge",
    props: { href: "#/" },
  });

  const barLeftDiv = createElement("div", {
    className: "flex items-center gap-4",
  });

  if (user) {
    const username = createElement("span", {
      text: `Welcome, ${user.username}`,
    });

    const logoutButton = createElement("button", {
      className: "rounded border px-3 py-1 hover:bg-gray-100",
      text: "Logout",
    });

    logoutButton.addEventListener("click", onLogout);

    const newRepoButton = createElement("button", {
      className:
        "flex items-center rounded bg-blue-600 p-1.5 text-white hover:bg-blue-700",
      attrs: { "aria-label": "New repository" },
      props: { title: "New repository", type: "button" },
      children: [PlusIcon("h-5 w-5")],
    });

    newRepoButton.addEventListener("click", () =>
      openCreateRepoDialog(user.username),
    );

    barLeftDiv.append(newRepoButton, username, logoutButton);
  } else {
    const loginLink = createElement("a", {
      className: "text-blue-600 hover:underline",
      text: "Login",
      props: { href: "#/login" },
    });

    const signupLink = createElement("a", {
      className: "text-blue-600 hover:underline",
      text: "Sign Up",
      props: { href: "#/signup" },
    });

    barLeftDiv.append(loginLink, signupLink);
  }

  header.append(title, barLeftDiv);

  return header;
}
