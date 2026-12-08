export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: { className?: string; text?: string; href?: string },
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);

  if (options?.className) {
    element.className = options.className;
  }

  if (options?.text) {
    element.textContent = options.text;
  }

  return element;
}
