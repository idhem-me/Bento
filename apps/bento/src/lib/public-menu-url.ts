export function publicMenuUrl(path: string, configured: string | undefined): string | null {
  const baseUrl = configured?.trim();
  if (!baseUrl || !/^https?:\/\/[^\s\\/?#]+\/?$/i.test(baseUrl)) return null;

  try {
    const origin = new URL(baseUrl);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    if (origin.protocol !== "https:" && !(loopback && origin.protocol === "http:")) return null;
    if (origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) return null;
    return `${origin.origin}${path}`;
  } catch {
    return null;
  }
}
