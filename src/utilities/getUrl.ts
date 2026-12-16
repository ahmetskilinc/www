const productionHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const getUrl =
  process.env.NODE_ENV === "production"
    ? `https://${productionHost || "ahmetk.dev"}`
    : `http://localhost:${process.env.PORT || 3000}`;
