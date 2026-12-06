export const getBaseUrl = () => {
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  if (!productionUrl) {
    throw new Error("VERCEL_PROJECT_PRODUCTION_URL is not set");
  }

  return `https://${productionUrl}`;
};
