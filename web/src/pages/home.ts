import { createElement } from "../utils/dom";

export function renderHome(): HTMLElement {
  const page = createElement("div", {
    className: "p-6",
  });

  const title = createElement("h1", {
    className: "text-3xl font-bold",
    text: "Welcome to Code Forge",
  });

  page.append(title);

  return page;
}
