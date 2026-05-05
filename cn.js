import { clsx } from "clsx";

/** Combine class names (handles strings, objects, arrays). */
export function cn(...inputs) {
  return clsx(inputs);
}
