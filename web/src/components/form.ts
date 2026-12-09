import { createElement, field } from "../utils/dom";

export type Credentials = { username: string; password: string };

export function AuthForm(
  title: string,
  onSubmit: (creds: Credentials) => Promise<void>,
): HTMLElement {
  const username = createElement("input", {
    className:
      "rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30",
    props: { id: "username", name: "username", type: "text", required: true },
  });

  const password = createElement("input", {
    className:
      "rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30",
    props: {
      id: "password",
      name: "password",
      type: "password",
      minLength: 4,
      required: true,
    },
  });

  const submitBtn = createElement("button", {
    className:
      "rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50",
    text: title,
    props: { type: "submit" },
  });

  const error = createElement("p", {
    className: "min-h-5 text-sm text-red-600",
  });

  const form = createElement("form", {
    className: "flex flex-col gap-4",
    children: [
      createElement("h1", {
        text: title,
        className: "text-2xl font-bold text-slate-900",
      }),
      field("Username", username),
      field("Password", password),
      submitBtn,
      error,
    ],
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.textContent = "";
    submitBtn.disabled = true;
    try {
      await onSubmit({ username: username.value, password: password.value });
    } catch (err) {
      error.textContent =
        err instanceof Error ? err.message : "Something went wrong";
    } finally {
      submitBtn.disabled = false;
    }
  });

  return form;
}
