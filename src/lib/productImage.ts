import type { SyntheticEvent } from "react";

export const PLACEHOLDER_IMAGE = "/placeholder.jpg";

export function onProductImageError(
  e: SyntheticEvent<HTMLImageElement, Event>,
  src?: string,
) {
  console.log("Missing image:", src);
  e.currentTarget.src = PLACEHOLDER_IMAGE;
}
