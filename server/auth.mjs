import { scrypt, randomBytes, timingSafeEqual, createHmac } from "node:crypto";
import { promisify } from "node:util";
const hash = promisify(scrypt);
export const DAYS = 30;
// Only a salted hash of the password is stored. A new password also makes a new secret, which signs everyone out.
export async function makeAuth(password) {
  const salt = randomBytes(16).toString("hex");
  return { salt, hash: (await hash(password, salt, 64)).toString("hex"), secret: randomBytes(32).toString("hex") };
}
export const checkPassword = async (auth, password) => timingSafeEqual(await hash(password, auth.salt, 64), Buffer.from(auth.hash, "hex"));
const sign = (auth, text) => createHmac("sha256", auth.secret).update(text).digest("hex");
export function newSession(auth) { const end = String(Date.now() + DAYS * 864e5); return `${end}.${sign(auth, end)}`; }
export function validSession(auth, token = "") {
  const [end, mark] = token.split(".");
  if (!auth || !/^\d+$/.test(end || "") || !/^[0-9a-f]{64}$/.test(mark || "")) return false;
  return timingSafeEqual(Buffer.from(mark), Buffer.from(sign(auth, end))) && Number(end) > Date.now();
}
