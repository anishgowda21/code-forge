import { renderNotFound } from "../pages/notfound";
import { renderSignup } from "../pages/signup";
import { renderLogin } from "../pages/login";
import { renderHome } from "../pages/home";
import { getUser } from "../state";
import { navigate, rememberPage } from "./navigate";
import { renderUserRepo } from "../pages/userRepo";

type Route = {
  path: string;
  render: (params: Record<string, string>) => HTMLElement;
  guestOnly?: boolean;
};

const routes: Route[] = [
  {
    path: "/",
    render: () => renderHome(),
  },
  {
    path: "/login",
    render: () => renderLogin(),
    guestOnly: true,
  },
  {
    path: "/signup",
    render: () => renderSignup(),
    guestOnly: true,
  },
  {
    path: "/:username/:repo",
    render: (params) => renderUserRepo(params),
  },
];

function matchRoute(
  pathname: string,
  routePath: string,
): Record<string, string> | null {
  const pathParts = pathname.split("/").filter(Boolean);
  const routeParts = routePath.split("/").filter(Boolean);

  if (pathParts.length !== routeParts.length) {
    return null;
  }

  const params: Record<string, string> = {};

  for (let i = 0; i < routeParts.length; i++) {
    const routePart = routeParts[i];
    const pathPart = pathParts[i];

    if (routePart.startsWith(":")) {
      try {
        params[routePart.slice(1)] = decodeURIComponent(pathPart);
      } catch {
        return null;
      }
    } else if (routePart !== pathPart) {
      return null;
    }
  }

  return params;
}

export function resolveRoute(): HTMLElement | null {
  const path = location.hash.slice(1) || "/";

  for (const route of routes) {
    const params = matchRoute(path, route.path);
    if (params === null) continue;

    const loggedIn = getUser() !== null;

    if (route.guestOnly && loggedIn) {
      navigate("#/");
      return null;
    }

    if (!route.guestOnly) rememberPage(location.hash);

    return route.render(params);
  }

  return renderNotFound();
}
