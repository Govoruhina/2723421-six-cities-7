const LOCAL_IMAGE_PATH = /^\/?(?:[\w.%~-]+\/)*[\w.%~-]+\.[\w]+(?:[?#][^\s\\]*)?$/i;
const HTTP_URL_START = /^https?:\/\/[^/?#]/i;
const INVALID_REFERENCE_CHARACTERS = /[\s\\]/;

export function isImageReference(value: unknown): boolean {
  if (typeof value !== 'string' || INVALID_REFERENCE_CHARACTERS.test(value)) {
    return false;
  }

  if (!HTTP_URL_START.test(value)) {
    return LOCAL_IMAGE_PATH.test(value);
  }

  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}
