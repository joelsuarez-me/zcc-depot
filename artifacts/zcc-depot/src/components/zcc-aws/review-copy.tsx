import { createContext, useContext } from "react";
import { ARTIFACT_COPY_DEFAULTS } from "@/data/zcc-aws-review";

/** Only provided while a presenter is explicitly reviewing the private draft. */
export const ReviewCopyCtx = createContext<Record<string, Record<string, string> | undefined> | null>(null);

export function useArtCopy(topicId: string) {
  const overrides = useContext(ReviewCopyCtx)?.[topicId];
  const defaults = ARTIFACT_COPY_DEFAULTS[topicId] ?? {};
  return (key: string) => overrides?.[key] ?? defaults[key] ?? "";
}
