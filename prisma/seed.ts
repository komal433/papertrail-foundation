import { PrismaClient } from "@prisma/client";
import orders from "./orders.json";
import { importOrder } from "../src/lib/importOrder";

const db = new PrismaClient();

async function main() {
  for (const data of orders.map(importOrder)) {
    // Empty update: running the seed again never overwrites changes made in the app.
    await db.order.upsert({ where: { reference: data.reference }, update: {}, create: data });
  }
  console.log(`Seeded ${orders.length} orders.`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => db.$disconnect());
