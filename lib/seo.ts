export const metadataBase = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000",
);

export function absoluteUrl(path: string): string {
  return new URL(path, metadataBase).toString();
}
