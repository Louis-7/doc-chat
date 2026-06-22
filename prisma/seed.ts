import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD = "admin123";

async function main() {
  const existing = await prisma.user.findUnique({ where: { username: DEFAULT_USERNAME } });
  if (existing) {
    console.log(`[seed] user "${DEFAULT_USERNAME}" already exists, skipping.`);
    return;
  }

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 12);
  await prisma.user.create({
    data: { username: DEFAULT_USERNAME, passwordHash },
  });

  console.log(`[seed] created admin user: ${DEFAULT_USERNAME} (password: ${DEFAULT_PASSWORD})`);
  console.log("[seed] please change the default password in Account settings.");
}

main()
  .catch((e) => {
    console.error("[seed] error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
