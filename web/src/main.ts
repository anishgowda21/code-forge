import "./style.css";

const app = document.getElementById("app");
const cf = document.createElement("div");
cf.textContent = "code-forge";
cf.className = "text-3xl font-bold text-blue-600";

if (app) {
  app.append(cf);
}
