import { createElement } from "../utils/dom";

export function renderError(error?: unknown): HTMLElement {
  const detail =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Something went wrong while starting the app.";

  const container = createElement("div", {
    className:
      "min-h-[90vh] flex flex-col items-center justify-center bg-red-50 px-6 text-center text-red-950",
  });

  const code = createElement("p", {
    className: "text-sm font-semibold tracking-wide text-red-600",
    text: "Error",
  });

  const title = createElement("h1", {
    className:
      "mt-2 text-3xl font-bold tracking-tight text-red-900 sm:text-4xl",
    text: "Something went wrong",
  });

  const description = createElement("p", {
    className: "mt-3 max-w-md text-sm text-red-700",
    text: detail,
  });

  const refreshButton = createElement("button", {
    className: "mt-6 text-sm font-medium text-red-600 hover:underline",
    text: "Refresh",
  });
  refreshButton.addEventListener("click", () => window.location.reload());

  container.append(code, title, description, refreshButton);
  return container;
}

export function renderInlineError(error: unknown): HTMLElement {
  return createElement("p", {
    className: "px-4 py-6 text-center text-sm text-slate-600",
    text: error instanceof Error ? error.message : "Something went wrong",
  });
}
