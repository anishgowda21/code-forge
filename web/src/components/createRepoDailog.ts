import { createRepo } from "../api";
import { navigate } from "../router/navigate";
import { createElement } from "../utils/dom";

export function openCreateRepoDialog(owner: string): void {
  const name = createElement("input", {
    className:
      "w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500",
    props: {
      name: "name",
      type: "text",
      required: true,
      placeholder: "my-project",
      autocomplete: "off",
    },
  });

  const error = createElement("p", { className: "text-sm text-red-600" });

  const cancel = createElement("button", {
    className: "rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-100",
    text: "Cancel",
    props: { type: "button" },
  });

  const submit = createElement("button", {
    className:
      "rounded bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700 disabled:opacity-50",
    text: "Create",
    props: { type: "submit" },
  });

  const form = createElement("form", {
    className: "space-y-4 p-6",
    children: [
      createElement("h2", {
        className: "text-lg font-semibold text-gray-900",
        text: "New repository",
      }),
      createElement("label", {
        className: "block space-y-1 text-sm font-medium text-gray-700",
        children: ["Repository name", name],
      }),
      error,
      createElement("div", {
        className: "flex justify-end gap-2",
        children: [cancel, submit],
      }),
    ],
  });

  const dialog = createElement("dialog", {
    className:
      "m-auto w-full max-w-md rounded-lg shadow-xl backdrop:bg-black/40",
    children: [form],
  });

  cancel.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => dialog.remove());

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.textContent = "";
    submit.disabled = true;
    try {
      const repo = await createRepo(owner, name.value.trim());
      dialog.close();
      navigate(`#/${repo.owner}/${repo.name}`);
    } catch (err) {
      error.textContent =
        err instanceof Error ? err.message : "Something went wrong";
    } finally {
      submit.disabled = false;
    }
  });

  document.body.append(dialog);
  dialog.showModal();
}
