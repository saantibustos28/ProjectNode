import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5432/real_estate_crm?schema=public";

const adapter = new PrismaPg(connectionString);

export const prisma = new PrismaClient({ adapter });
