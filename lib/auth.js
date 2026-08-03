import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE_NAME = "studio_admin_session";

// Token session sederhana: hash dari ADMIN_PASSWORD + secret.
// Bukan JWT, tapi cukup aman untuk skala kecil karena:
// - tidak menyimpan password asli di cookie
// - tetap perlu tahu ADMIN_PASSWORD untuk membuat token yang valid
function getExpectedToken() {
  const secret = process.env.SESSION_SECRET || "change-me-please";
  const password = process.env.ADMIN_PASSWORD || "";
  return crypto.createHash("sha256").update(`${secret}:${password}`).digest("hex");
}

export function createSessionToken() {
  return getExpectedToken();
}

export function isValidLogin(username, password) {
  const validUser = process.env.ADMIN_USERNAME || "admin";
  const validPass = process.env.ADMIN_PASSWORD || "";
  return username === validUser && password === validPass && validPass.length > 0;
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return token === getExpectedToken();
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
