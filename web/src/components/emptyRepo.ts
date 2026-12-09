import { getUser } from "../state";
import type { UserRepo } from "../types";
import { createElement } from "../utils/dom";
import { Instruction } from "./codeBlock";

export function EmptyRepo(repo: UserRepo): HTMLElement {
  const isOwner = getUser()?.username === repo.owner;

  if (!isOwner) {
    return createElement("div", {
      className:
        "rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center",
      children: [
        createElement("p", {
          className: "text-slate-500",
          text: "This repository is empty.",
        }),
      ],
    });
  }

  const url = `${location.origin}/${repo.owner}/${repo.name}.git`;
  const branch = repo.default_branch || "main";

  return createElement("div", {
    className: "space-y-6",
    children: [
      createElement("p", {
        className: "text-slate-700",
        text: "This repository is empty. Push some code to get started.",
      }),
      Instruction("Create a new repository on your machine", [
        "git init",
        "git add .",
        'git commit -m "first commit"',
        `git branch -M ${branch}`,
        `git remote add origin ${url}`,
        `git push -u origin ${branch}`,
      ]),
      Instruction("Or push an existing repository", [
        `git remote add origin ${url}`,
        `git push -u origin ${branch}`,
      ]),
    ],
  });
}
