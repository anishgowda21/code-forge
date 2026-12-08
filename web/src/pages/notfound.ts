import { createElement } from "../utils/dom";

export function renderNotFound(): HTMLElement {
  const container = createElement("div", {
    className:
      "min-h-[90vh] flex flex-col items-center justify-center bg-slate-50 px-6 text-center text-slate-900",
  });

  const code = createElement("p", {
    className: "text-sm font-semibold tracking-wide text-blue-600",
    text: "404",
  });

  const title = createElement("h1", {
    className: "mt-2 text-3xl font-bold tracking-tight sm:text-4xl",
    text: "Page not found",
  });

  const description = createElement("p", {
    className: "mt-3 max-w-md text-sm text-slate-600",
    text: "Sorry, we couldn't find the page you were looking for.",
  });

  const homeLink = createElement("a", {
    className: "text-blue-600 hover:underline",
    text: "Go back home",
    props: { href: "#/" },
  });

  container.append(code, title, description, homeLink);
  return container;
}
