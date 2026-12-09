import { signup } from "../api";
import { AuthForm } from "../components/form";
import { navigate } from "../router";
import { getUser } from "../state";
import { createElement } from "../utils/dom";

export function renderSignup(): HTMLElement {
  if (getUser() !== null) {
    navigate("#/");
  }

  const form = AuthForm("Sign up", async (creds) => {
    await signup(creds.username, creds.password);
    navigate("#/login");
  });

  return createElement("div", {
    className:
      "mx-auto mt-16 w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm",
    children: [
      form,
      createElement("p", {
        className: "mt-4 text-center text-sm text-slate-600",
        children: [
          "Already have an account? ",
          createElement("a", {
            className: "text-blue-600 hover:underline",
            text: "Log in",
            props: { href: "#/login" },
          }),
        ],
      }),
    ],
  });
}
