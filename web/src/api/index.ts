import type { RefTree, Repo, User, UserRepo, Blob, Commit } from "../types";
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

export function getUserRepos(
  username: string,
  limit: number,
  offset = 0,
): Promise<Repo[]> {
  const qs = buildQuery({ limit, offset: offset || undefined });
  return cached(`repos:${username}${qs}`, TTL, () =>
    request<Repo[]>(`/api/users/${username}/repos${qs}`),
  );
}

export function getTree(
  username: string,
  repo: string,
  ref: string,
  path: string,
): Promise<RefTree> {
  const qs = buildQuery({ ref, path });
  return cached(`tree:${username}/${repo}${qs}`, TTL, () =>
    request<RefTree>(`/api/users/${username}/repos/${repo}/tree${qs}`),
  );
}

export function getBlob(
  username: string,
  repo: string,
  ref: string,
  path: string,
): Promise<Blob> {
  const qs = buildQuery({ ref, path });
  return cached(`blob:${username}/${repo}${qs}`, TTL, () =>
    request<Blob>(`/api/users/${username}/repos/${repo}/blob${qs}`),
  );
}

export function getCommits(
  username: string,
  repo: string,
  ref: string,
  path: string,
  limit: number,
  offset = 0,
): Promise<Commit[]> {
  const qs = buildQuery({ ref, path, limit, offset: offset || undefined });
  return cached(`commits:${username}/${repo}${qs}`, TTL, () =>
    request<Commit[]>(`/api/users/${username}/repos/${repo}/commits${qs}`),
  );
}

function buildQuery(
  params: Record<string, string | number | undefined>,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}
