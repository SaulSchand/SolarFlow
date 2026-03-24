import { cleanupTestLeads, disposeTestDb } from "./support/db";

export default async function globalTeardown() {
  await cleanupTestLeads();
  await disposeTestDb();
}
