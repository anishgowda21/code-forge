import { logout } from "../api";
import { clearCache } from "../api/cache";
import { AppHeader } from "../components/header";
import { resolveRoute } from "../router";
import { getUser, setUser } from "../state";
import { createElement } from "../utils/dom";

const root = document.querySelector<HTMLDivElement>("#app");

export function renderApp(): void {
  if (!root) {
    throw new Error("App root not found");
  }

  const page = resolveRoute();
  if (page === null) return; // a redirect was triggered; hashchange will call renderApp again

  const header = AppHeader(getUser(), handleLogout);
  const main = createElement("main", { children: [page] });

  root.replaceChildren(header, main);
}

async function handleLogout(): Promise<void> {
  try {
    await logout();
    setUser(null);
    clearCache();
    renderApp();
  } catch (err) {
    console.error("Logout failed:", err);
  }
}
