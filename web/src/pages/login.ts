import { createElement } from "../utils/dom";

export function renderLogin(): HTMLElement {
  const page = createElement("div", {
    className: "p-6",
  });

  const title = createElement("h1", {
    className: "text-2xl font-bold",
    text: "Login",
  });

  page.append(title);

  return page;
}
