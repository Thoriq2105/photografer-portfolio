import { neon } from "@neondatabase/serverless";

export function hasDatabaseEnv(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url &&
      (url.startsWith("postgres://") || url.startsWith("postgresql://")) &&
      !url.includes("ep-example")
  );
}

export function getSql() {
  if (!hasDatabaseEnv()) {
    throw new Error("DATABASE_URL Neon PostgreSQL belum dikonfigurasi.");
  }
  return neon(process.env.DATABASE_URL!);
}
