/**
 * Restricts post-auth redirect targets to safe same-origin relative paths.
 * Blocks protocol-relative URLs (//evil.com), backslashes, and control chars.
 */
export function sanitizeNext(
  raw: string | null | undefined,
  fallback = "/",
): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}
