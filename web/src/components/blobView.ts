import { createElement } from "../utils/dom";
import type { Blob } from "../types";
import { formatSize } from "../utils";
import { CodeBlock } from "./codeBlock";

export function BlobView(blob: Blob): HTMLElement {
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
    body = notice("Binary file, not shown.");
  } else if (blob.content === undefined || blob.content === "") {
    body = notice(
      blob.truncated ? "File is too large to display." : "This file is empty.",
    );
  } else {
    const lines = CodeBlock("", [blob.content]);
    body = blob.truncated
      ? createElement("div", {
          children: [
            lines,
            notice("File truncated. Only the first part is shown."),
          ],
        })
      : lines;
  }

  return createElement("div", {
    className: "overflow-hidden rounded-lg border border-slate-200",
    children: [meta, body],
  });
}

function notice(text: string): HTMLElement {
  return createElement("p", {
    className: "px-4 py-6 text-center text-sm text-slate-500",
    text,
  });
}
