import "server-only";
import { sha256 } from "./crypto";

/** Hash of everything a reviewer approves. Publishing checks it so a changed revision cannot go live on a stale approval. */
export function revisionHash(r: {
  title: string;
  summary: string;
  seoTitle: string | null;
  seoDescription: string | null;
  blocks: unknown;
  reviewerPersonSlug: string | null;
  authorPersonSlug: string | null;
}) {
  return sha256(
    JSON.stringify([r.title, r.summary, r.seoTitle ?? "", r.seoDescription ?? "", r.blocks, r.reviewerPersonSlug ?? "", r.authorPersonSlug ?? ""]),
  );
}
