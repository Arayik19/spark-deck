/** A short unique id for things saved on the device, like `manual:m4x1k2-9fa3c1`. */
export function newId(prefix: string) {
  return `${prefix}${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
