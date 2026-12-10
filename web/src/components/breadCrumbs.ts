import { repoLink } from "../router/links";
import type { UserRepo } from "../types";
import { createElement } from "../utils/dom";

export function Breadcrumbs(
  repo: UserRepo,
  ref: string,
  path: string,
): HTMLElement {
  const segments = path.split("/").filter(Boolean);

  const crumb = (label: string, crumbPath: string, current: boolean) =>
    current
      ? createElement("span", {
          className: "font-semibold text-slate-900",
          text: label,
        })
      : createElement("a", {
          className: "text-blue-600 hover:underline",
          text: label,
          props: {
            href: repoLink(repo.owner, repo.name, { ref, path: crumbPath }),
          },
        });

  const children: (Node | string)[] = [
    crumb(repo.name, "", segments.length === 0),
  ];

  segments.forEach((segment, i) => {
    const crumbPath = segments.slice(0, i + 1).join("/");

    children.push(
      createElement("span", {
        className: "text-slate-400",
        text: "/",
      }),
      crumb(segment, crumbPath, i === segments.length - 1),
    );
  });

  return createElement("nav", {
    className: "flex flex-wrap items-center gap-1.5 text-sm",
    children,
  });
}
