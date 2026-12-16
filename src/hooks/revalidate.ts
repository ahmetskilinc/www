import { revalidatePath } from "next/cache";
import type { CollectionConfig, GlobalAfterChangeHook } from "payload";

export function revalidateCollectionPage(path: "/" | "/links"): CollectionConfig["hooks"] {
  return {
    afterChange: [
      ({ context, doc, draft, operation }) => {
        // A version-only save leaves the public row alone. Unpublishing updates
        // that row to "draft", even if the previous version was already a draft.
        if (context.disableRevalidate || draft || (operation === "create" && doc._status === "draft")) return;
        revalidatePath(path);
      },
    ],
    afterDelete: [
      ({ context, doc }) => {
        if (!context.disableRevalidate && doc._status !== "draft") revalidatePath(path);
      },
    ],
  };
}

export const revalidateProfile: GlobalAfterChangeHook = ({ context }) => {
  if (!context.disableRevalidate) revalidatePath("/");
};
