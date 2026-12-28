import "server-only";
import { rows, run } from "@/lib/db";
import { hashPassword } from "./password";
import { startSession } from "./session";

/** بيضيف أول حساب مدير ويدخّله. بيرجع false لو فيه حساب سبقه */
export async function startFirstAdmin({ name, email, password }: { name: string; email: string; password: string }) {
  const added = await run(
    `INSERT INTO users (name, email, password, created_at)
     SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM users)`,
    [name, email, await hashPassword(password), new Date().toISOString()],
  );
  if (!added) return false;
  const [user] = await rows("SELECT id FROM users WHERE email = ?", [email]);
  await startSession(Number(user.id));
  return true;
}
