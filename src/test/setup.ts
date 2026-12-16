if (!process.env.DATABASE_URL?.includes("localhost:5433")) {
  throw new Error("Tests must run against the local test database.");
}
