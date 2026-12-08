import { ApiError, me } from "./api";
import type { User } from "./types";

let currentUser: User | null = null;

export function getUser(): User | null {
  return currentUser;
}

export function setUser(user: User | null): void {
  currentUser = user;
}

export async function initState(): Promise<void> {
  try {
    currentUser = await me();
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      currentUser = null;
      return;
    }

    throw err;
  }
}
