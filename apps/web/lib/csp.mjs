export function contentPolicy(nonce) {
  return [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "form-action 'self'",
    "worker-src 'self' blob:",
    "connect-src 'self' blob: data:",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    "img-src 'self' data: blob:",
    "style-src 'self' 'unsafe-inline'",
    // Next reads the first directive starting with script-src for its nonce.
    nonce
      ? "script-src 'self' 'nonce-" +
        nonce +
        "' 'strict-dynamic'" +
        (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "")
      : "script-src 'self'",
    "script-src-attr 'none'",
  ].join("; ");
}
