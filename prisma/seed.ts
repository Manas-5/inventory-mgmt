import dotenv from "dotenv";
dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local", override: true });

import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "../lib/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const userId = "65249d20-8226-4951-a01d-ae055f16fd99";

  const deleted = await prisma.product.deleteMany({ where: { userId } });
  console.log(`Deleted ${deleted.count} existing products for user.`);

  const now = Date.now();
  await prisma.product.createMany({
    data: Array.from({ length: 25 }).map((_, i) => ({
      id: randomUUID(),
      userId,
      name: `Product ${i + 1}`,
      price: (Math.random() * 90 + 10).toFixed(2),
      quantity: Math.floor(Math.random() * 19) + 1,
      lowStockAt: 5,
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * (i * 5)),
      updatedAt: new Date(),
    })),
  });

  console.log("Seed data created successfully!");
  console.log(`Created 25 products for user ID: ${userId}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
