import type { RefTree, Repo, User, UserRepo, Blob } from "../types";
import { cached, clearCache } from "./cache";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init);

  if (!res.ok) {
    const data = await res.text();
    let msg = "";
    try {
      msg = JSON.parse(data).error;
    } catch {
      msg = data;
    }
    throw new ApiError(res.status, msg || res.statusText);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

const TTL = 30_000;

function jsonBody(data: unknown): RequestInit {
  return {
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  };
}

export async function signup(
  username: string,
  password: string,
): Promise<User> {
  return request<User>("/api/users", {
    method: "POST",
    ...jsonBody({ username, password }),
  });
}

export async function me(): Promise<User> {
  return request<User>("/api/me");
}

export async function login(username: string, password: string): Promise<User> {
  return request<User>("/api/login", {
    method: "POST",
    ...jsonBody({ username, password }),
  });
}

export async function logout(): Promise<void> {
  return request<void>("/api/logout", {
    method: "POST",
  });
}

export async function createRepo(
  username: string,
  name: string,
): Promise<Repo> {
  const repo = request<Repo>(`/api/users/${username}/repos`, {
    method: "POST",
    ...jsonBody({ name }),
  });

  clearCache();
  return repo;
}

export function getRepo(username: string, repo: string): Promise<UserRepo> {
  return cached(`repo:${username}/${repo}`, TTL, () =>
    request<UserRepo>(`/api/users/${username}/repos/${repo}`),
  );
}

export function getTree(
  username: string,
  repo: string,
  ref: string,
  path: string,
): Promise<RefTree> {
  return cached(`tree:${username}/${repo}?${treeQuery(ref, path)}`, TTL, () =>
    request<RefTree>(
      `/api/users/${username}/repos/${repo}/tree${treeQuery(ref, path)}`,
    ),
  );
}

export function getBlob(
  username: string,
  repo: string,
  ref: string,
  path: string,
): Promise<Blob> {
  return cached(`blob:${username}/${repo}?${treeQuery(ref, path)}`, TTL, () =>
    request<Blob>(
      `/api/users/${username}/repos/${repo}/blob${treeQuery(ref, path)}`,
    ),
  );
}

function treeQuery(ref: string, path: string): string {
  const query = new URLSearchParams();
  if (ref) query.set("ref", ref);
  if (path) query.set("path", path);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}
