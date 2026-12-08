import { renderApp } from "./render";
import { initState } from "./state";
import "./style.css";

async function main() {
  try {
    await initState();
    renderApp();
  } catch (error) {
    console.error("Failed to initialize app:", error);
  }
}

main();
