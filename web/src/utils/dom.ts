type ElementProps<T extends HTMLElement> = Partial<
  Omit<
    T,
    | "style"
    | "classList"
    | "children"
    | "className"
    | "textContent"
    | "innerHTML"
    | "outerHTML"
  >
>;

type ElementOptions<T extends HTMLElement> = {
  className?: string;
  text?: string;
  attrs?: Record<string, string>;
  dataset?: Record<string, string>;
  props?: ElementProps<T>;
  children?: (Node | string)[];
};

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions<HTMLElementTagNameMap[K]> = {},
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  const { className, text, attrs, dataset, props, children } = options;

  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  if (props) Object.assign(el, props);

  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  }

  if (dataset) Object.assign(el.dataset, dataset);

  if (children) el.append(...children);

  return el;
}

export function field(
  label: string,
  input: HTMLInputElement,
): HTMLLabelElement {
  return createElement("label", {
    children: [label, input],
    className: "flex flex-col gap-1 text-sm font-medium text-slate-700",
  });
}
