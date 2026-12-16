import type { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  authorship: false,
  versions: false,
  admin: {
    useAsTitle: "email",
  },
  fields: [],
};
