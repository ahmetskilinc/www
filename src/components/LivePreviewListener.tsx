"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useRouter } from "next/navigation";

// Re-renders the page whenever a document is (auto)saved in the admin's live preview.
export function LivePreviewListener() {
  const router = useRouter();
  if (typeof window === "undefined") return null;
  return <RefreshRouteOnSave refresh={router.refresh} serverURL={window.location.origin} />;
}
