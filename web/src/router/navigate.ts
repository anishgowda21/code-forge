let returnTo = "#/";

export function navigate(path: string): void {
  window.location.hash = path;
}

export function rememberPage(hash: string): void {
  returnTo = hash;
}

export function navigateBack(): void {
  navigate(returnTo);
}
