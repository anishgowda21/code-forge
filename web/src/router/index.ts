import { renderNotFound } from "../pages/notfound";
import { renderSignup } from "../pages/signup";
import { renderLogin } from "../pages/login";
import { renderHome } from "../pages/home";
import { getUser } from "../state";
import { navigate, rememberPage } from "./navigate";
import { renderUserRepo } from "../pages/userRepo";
import { renderBlob } from "../pages/blob";
import { renderCommits } from "../pages/commits";
import { renderProfile } from "../pages/profile";

type Route = {
  path: string;
  render: (
    params: Record<string, string>,
    query: URLSearchParams,
  ) => HTMLElement;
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
    render: (params, query) => renderUserRepo(params, query),
  },
  {
    path: "/:username/:repo/blob",
    render: (params, query) => renderBlob(params, query),
  },
  {
    path: "/:username/:repo/commits",
    render: (params, query) => renderCommits(params, query),
  },
  {
    path: "/:username",
    render: (params) => renderProfile(params),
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
  const { path, query } = parseLocation();

  for (const route of routes) {
    const params = matchRoute(path, route.path);
    if (params === null) continue;

    const loggedIn = getUser() !== null;

    if (route.guestOnly && loggedIn) {
      navigate("#/");
      return null;
    }

    if (!route.guestOnly) rememberPage(location.hash);

    return route.render(params, query);
  }

  return renderNotFound();
}

function parseLocation(): { path: string; query: URLSearchParams } {
  const raw = location.hash.slice(1);
  const i = raw.indexOf("?");
  const path = (i === -1 ? raw : raw.slice(0, i)) || "/";
  const query = new URLSearchParams(i === -1 ? "" : raw.slice(i + 1));
  return { path, query };
}
