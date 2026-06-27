const KEY = "gta_grind_uid";

function getUid(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

/**
 * Appends ?uid=xxx to the URL. Dead simple. Cannot fail.
 */
export async function api(path: string, init?: RequestInit): Promise<Response> {
  const uid = getUid();
  if (!uid) return fetch(path, init);

  const sep = path.includes("?") ? "&" : "?";
  return fetch(`${path}${sep}uid=${encodeURIComponent(uid)}`, init);
}
