import type { RefTree, Repo, User, UserRepo, Blob } from "./types";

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
  return request<Repo>(`/api/users/${username}/repos`, {
    method: "POST",
    ...jsonBody({ name }),
  });
}

export async function getRepo(
  username: string,
  repo: string,
): Promise<UserRepo> {
  return request<UserRepo>(`/api/users/${username}/repos/${repo}`);
}

export async function getTree(
  username: string,
  repo: string,
  ref: string,
  path: string,
): Promise<RefTree> {
  return request<RefTree>(
    `/api/users/${username}/repos/${repo}/tree${treeQuery(ref, path)}`,
  );
}

export async function getBlob(
  username: string,
  repo: string,
  ref: string,
  path: string,
): Promise<Blob> {
  return request<Blob>(
    `/api/users/${username}/repos/${repo}/blob${treeQuery(ref, path)}`,
  );
}

function treeQuery(ref: string, path: string): string {
  const query = new URLSearchParams();
  if (ref) query.set("ref", ref);
  if (path) query.set("path", path);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}
