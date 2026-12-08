import { logout } from "./api";
import { renderHeader } from "./components/header";
import { getUser, setUser } from "./state";

const root = document.querySelector<HTMLDivElement>("#app");

export function renderApp(): void {
  if (!root) {
    throw new Error("App root not found");
  }

  const user = getUser();
  root.replaceChildren();

  const header = renderHeader(user, handleLogout);

  const main = document.createElement("main");

  root.append(header, main);
}

async function handleLogout(): Promise<void> {
  try {
    await logout();

    setUser(null);
    renderApp();
  } catch (err) {
    console.error("Logout failed:", err);
  }
}
