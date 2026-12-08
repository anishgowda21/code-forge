import { renderError } from "./pages/error";
import { renderApp } from "./render";
import { initState } from "./state";
import "./style.css";

async function main() {
  try {
    await initState();
    window.addEventListener("hashchange", renderApp);

    renderApp();
  } catch (error) {
    console.error("Failed to initialize app:", error);
    const root = document.getElementById("app") ?? document.body;
    root.replaceChildren(renderError(error));
  }
}

main();
