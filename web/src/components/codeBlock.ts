import { createElement } from "../utils/dom";

export function Instruction(title: string, lines: string[]): HTMLElement {
  return createElement("div", {
    className: "space-y-2",
    children: [
      createElement("h2", {
        className: "text-sm font-semibold text-blue-600",
        text: title,
      }),
      createElement("pre", {
        className:
          "overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-sm text-slate-100",
        text: lines.join("\n"),
      }),
    ],
  });
}
