import { createElement } from "../utils/dom";

export function CodeBlock(title: string, lines: string[]): HTMLElement {
  return createElement("div", {
    className: "space-y-2",
    children: [
      createElement("h2", {
        className: "text-sm font-semibold text-slate-700",
        text: title,
      }),
      createElement("pre", {
        className:
          "overflow-x-auto rounded-lg bg-slate-100 p-4 font-mono text-sm text-slate-800",
        text: lines.join("\n"),
      }),
    ],
  });
}
