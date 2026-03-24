import { chromium, type FullConfig } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

import { cleanupTestLeads, disposeTestDb } from "./support/db";

export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL;

  if (typeof baseURL !== "string") {
    throw new Error("Playwright baseURL is not configured.");
  }

  await cleanupTestLeads();

  const authDir = path.join(process.cwd(), "playwright", ".auth");
  await fs.mkdir(authDir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@solarflow.ai";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "solar123";

  await page.goto(`${baseURL}/login`);
  await page.getByLabel("E-mail").fill(adminEmail);
  await page.getByLabel("Senha").fill(adminPassword);
  await page.getByRole("button", { name: "Entrar no painel" }).click();
  await page.getByLabel("Codigo de verificacao").fill(process.env.AUTH_EMAIL_TEST_CODE ?? "123456");
  await page.getByRole("button", { name: "Validar codigo" }).click();
  await page.waitForURL("**/dashboard");

  await page.context().storageState({
    path: path.join(authDir, "user.json"),
  });

  await browser.close();
  await disposeTestDb();
}
