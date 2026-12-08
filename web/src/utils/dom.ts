type HrefOptions<T> = "href" extends keyof T
  ? { href?: string }
  : { href?: never };

type ElementOptions<T> = {
  className?: string;
  text?: string;
} & HrefOptions<T>;

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: ElementOptions<HTMLElementTagNameMap[K]>,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);

  if (options?.className) {
    element.className = options.className;
  }

  if (options?.text) {
    element.textContent = options.text;
  }

  if (options?.href && "href" in element) {
    element.href = options.href;
  }

  return element;
}
