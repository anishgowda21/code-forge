export interface User {
  id: string;
  username: string;
  created_at: string;
}

export interface Repo {
  id: string;
  name: string;
  owner: string;
  created_at: string;
}

export interface Branch {
  name: string;
  commit: string;
}

export interface UserRepo extends Repo {
  default_branch: string;
  branches: Branch[];
  empty: boolean;
}

export interface RefTreeEntry {
  name: string;
  type: "dir" | "file" | "symlink" | "submodule";
  mode: string;
  sha: string;
  size?: number;
}

export interface RefTree {
  ref: string;
  path: string;
  entries: RefTreeEntry[];
}

export interface Blob {
  ref: string;
  path: string;
  sha: string;
  mode: string;
  size: number;
  binary: boolean;
  truncated: boolean;
  content?: string;
}

export interface CommitHistory {
  sha: string;
  parents: string[];
  author: string;
  authored_at: string;
  message: string;
}
