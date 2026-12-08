import { createElement } from "../utils/dom";

export function renderSignup(): HTMLElement {
  const page = createElement("div", {
    className: "p-6",
  });

  const title = createElement("h1", {
    className: "text-2xl font-bold",
    text: "Create an account",
  });

  page.append(title);

  return page;
}
