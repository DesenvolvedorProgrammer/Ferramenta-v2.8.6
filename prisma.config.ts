import { config } from "dotenv";
import { defineConfig } from "@prisma/config";

// Força o dotenv a carregar especificamente o arquivo .env.local
config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});