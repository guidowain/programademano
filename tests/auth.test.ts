import assert from "node:assert/strict";
import { test } from "node:test";
import { SignJWT } from "jose";
import {
  adminCookieOptions,
  checkAdminCredentials,
  createAdminToken,
  readAuthConfig,
  verifyAdminToken,
} from "@/lib/auth";

const ENV = {
  ADMIN_USERNAME: "gui-de-prueba",
  ADMIN_PASSWORD: "una-clave-larga-de-prueba",
  JWT_SECRET: "secreto-de-prueba-de-al-menos-32-caracteres",
};

function config(env: Record<string, string | undefined> = ENV) {
  const result = readAuthConfig(env);
  assert.ok(result.ok);
  return result.config;
}

test("sin variables no hay acceso, y dice qué falta", () => {
  const result = readAuthConfig({});
  assert.equal(result.ok, false);
  assert.deepEqual(result.ok === false && result.problems, [
    "falta ADMIN_USERNAME",
    "falta ADMIN_PASSWORD",
    "falta JWT_SECRET",
  ]);
});

test("una contraseña o un secreto cortos no sirven", () => {
  const result = readAuthConfig({ ...ENV, ADMIN_PASSWORD: "corta", JWT_SECRET: "corto" });
  assert.deepEqual(result.ok === false && result.problems, [
    "ADMIN_PASSWORD tiene que tener al menos 12 caracteres",
    "JWT_SECRET tiene que tener al menos 32 caracteres",
  ]);
});

test("solo entra el usuario y la contraseña configurados", async () => {
  const c = config();
  assert.equal(await checkAdminCredentials(ENV.ADMIN_USERNAME, ENV.ADMIN_PASSWORD, c), true);
  assert.equal(await checkAdminCredentials(ENV.ADMIN_USERNAME, "otra-clave-larga-de-prueba", c), false);
  assert.equal(await checkAdminCredentials("otro", ENV.ADMIN_PASSWORD, c), false);
  assert.equal(await checkAdminCredentials(undefined, undefined, c), false);
  assert.equal(await checkAdminCredentials("", "", c), false);
  assert.equal(await checkAdminCredentials({ $ne: "" }, ["x"], c), false);
});

test("el token propio vale; sin configuración no vale ninguno", async () => {
  const token = await createAdminToken(config());
  assert.equal((await verifyAdminToken(token, ENV))?.username, ENV.ADMIN_USERNAME);
  assert.equal(await verifyAdminToken(token, {}), null);
  assert.equal(await verifyAdminToken(undefined, ENV), null);
  assert.equal(await verifyAdminToken("no-es-un-token", ENV), null);
});

test("cambiar la contraseña, el secreto o el usuario cierra las sesiones abiertas", async () => {
  const token = await createAdminToken(config());
  assert.equal(await verifyAdminToken(token, { ...ENV, ADMIN_PASSWORD: "otra-clave-larga-de-prueba" }), null);
  assert.equal(await verifyAdminToken(token, { ...ENV, JWT_SECRET: "otro-secreto-de-prueba-de-al-menos-32" }), null);
  assert.equal(await verifyAdminToken(token, { ...ENV, ADMIN_USERNAME: "otra-persona" }), null);
});

test("un token firmado solo con el secreto (sin la contraseña) no vale", async () => {
  const forged = await new SignJWT({ username: ENV.ADMIN_USERNAME })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(ENV.JWT_SECRET));
  assert.equal(await verifyAdminToken(forged, ENV), null);
});

test("un token vencido no vale", async () => {
  const c = config();
  const key = new TextEncoder().encode(`${c.secret}\u0000programa-de-mano:admin:${c.password}`);
  const expired = await new SignJWT({ username: c.username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(Math.floor(Date.now() / 1000) - 8 * 24 * 3600)
    .setExpirationTime(Math.floor(Date.now() / 1000) - 24 * 3600)
    .sign(key);
  assert.equal(await verifyAdminToken(expired, ENV), null);
});

test("la cookie es HttpOnly, SameSite y Secure salvo en desarrollo", () => {
  assert.deepEqual(adminCookieOptions({ NODE_ENV: "production" }), {
    httpOnly: true, secure: true, sameSite: "lax", maxAge: 604800, path: "/",
  });
  assert.equal(adminCookieOptions({}).secure, true);
  assert.equal(adminCookieOptions({ NODE_ENV: "development" }).secure, false);
});
