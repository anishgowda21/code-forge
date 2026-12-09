import { ApiError, getBlob, getRepo } from "../api";
import { RepoHeader } from "../components/repoHeader";
import { repoLink } from "../router/links";
import type { UserRepo, Blob } from "../types";
import { formatSize } from "../utils";
import { createElement } from "../utils/dom";
import { renderInlineError } from "./error";
import { renderNotFound } from "./notfound";

export function renderBlob(
  params: Record<string, string>,
  query: URLSearchParams,
): HTMLElement {
  const page = createElement("section", {
    className: "mx-auto max-w-5xl px-4 py-8",
    children: [
      createElement("p", { className: "text-slate-500", text: "Loading..." }),
    ],
  });

  loadBlob(
    page,
    params.username,
    params.repo,
    query.get("ref") ?? "",
    query.get("path") ?? "",
  );
  return page;
}

async function loadBlob(
  page: HTMLElement,
  username: string,
  name: string,
  ref: string,
  path: string,
) {
  let repo: UserRepo;
  let blob: Blob;

  try {
    repo = await getRepo(username, name);
    const effectiveRef = ref || repo.default_branch;
    blob = await getBlob(username, name, ref, path);
    ref = effectiveRef;
  } catch (err) {
    page.replaceChildren(
      err instanceof ApiError && err.status === 404
        ? renderNotFound()
        : renderInlineError(err),
    );
    return;
  }

  page.replaceChildren(
    createElement("div", {
      className: "space-y-4",
      children: [
        RepoHeader(repo),
        BlobBreadcrumbs(repo, ref, path),
        BlobView(blob),
      ],
    }),
  );
}

function BlobBreadcrumbs(
  repo: UserRepo,
  ref: string,
  path: string,
): HTMLElement {
  const segments = path.split("/").filter(Boolean);

  const children: (Node | string)[] = [
    createElement("a", {
      className: "text-blue-600 hover:underline",
      text: repo.name,
      props: { href: repoLink(repo.owner, repo.name, { ref }) },
    }),
  ];

  segments.forEach((segment, i) => {
    children.push(
      createElement("span", { className: "text-slate-400", text: "/" }),
    );

    if (i === segments.length - 1) {
      children.push(
        createElement("span", {
          className: "font-semibold text-slate-900",
          text: segment,
        }),
      );
    } else {
      children.push(
        createElement("a", {
          className: "text-blue-600 hover:underline",
          text: segment,
          props: {
            href: repoLink(repo.owner, repo.name, {
              ref,
              path: segments.slice(0, i + 1).join("/"),
            }),
          },
        }),
      );
    }
  });

  return createElement("nav", {
    className: "flex flex-wrap items-center gap-1.5 text-sm",
    children,
  });
}

function BlobView(blob: Blob): HTMLElement {
  const meta = createElement("div", {
    className:
      "flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500",
    children: [
      createElement("span", { text: formatSize(blob.size) }),
      createElement("code", {
        className: "font-mono",
        text: blob.sha.slice(0, 7),
      }),
    ],
  });

  let body: HTMLElement;

  if (blob.binary) {
    body = Notice("Binary file, not shown.");
  } else if (blob.content === undefined || blob.content === "") {
    body = Notice(
      blob.truncated ? "File is too large to display." : "This file is empty.",
    );
  } else {
    const lines = createElement("pre", {
      className:
        "overflow-x-auto p-4 font-mono text-sm leading-relaxed text-slate-800",
      text: blob.content,
    });
    body = blob.truncated
      ? createElement("div", {
          children: [
            lines,
            Notice("File truncated. Only the first part is shown."),
          ],
        })
      : lines;
  }

  return createElement("div", {
    className: "overflow-hidden rounded-lg border border-slate-200",
    children: [meta, body],
  });
}

function Notice(text: string): HTMLElement {
  return createElement("p", {
    className: "px-4 py-6 text-center text-sm text-slate-500",
    text,
  });
}
