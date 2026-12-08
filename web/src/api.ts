import type { User } from "./types";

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
