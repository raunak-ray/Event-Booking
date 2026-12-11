const PREFIX = "evt:";
const SUFFIX = ":tk";

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function fromBase64Url(encoded: string): string | null {
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) {
    return null;
  }

  try {
    const padded = encoded
      .replaceAll("-", "+")
      .replaceAll("_", "/")
      .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeEventCode(eventCode: string): string {
  return toBase64Url(`${PREFIX}${eventCode}${SUFFIX}`);
}

export function decodeEventCode(slug: string): string | null {
  if (/^\d+$/.test(slug)) {
    return null;
  }

  const decoded = fromBase64Url(slug);
  if (!decoded || !decoded.startsWith(PREFIX) || !decoded.endsWith(SUFFIX)) {
    return null;
  }

  const eventCode = decoded.slice(
    PREFIX.length,
    decoded.length - SUFFIX.length,
  );
  return eventCode.length > 0 ? eventCode : null;
}
