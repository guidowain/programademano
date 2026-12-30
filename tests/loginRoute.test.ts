import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/auth/login/route";
import { verifyAdminToken } from "@/lib/auth";

const ENV: Record<string, string> = {
  ADMIN_USERNAME: "gui-de-prueba",
  ADMIN_PASSWORD: "una-clave-larga-de-prueba",
  JWT_SECRET: "secreto-de-prueba-de-al-menos-32-caracteres",
};
const NAMES = [...Object.keys(ENV), "KV_REST_API_URL", "KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"];

let ipCounter = 0;
let ip = "";

beforeEach(() => {
  for (const name of NAMES) delete process.env[name];
  Object.assign(process.env, ENV);
  // Cada test entra desde una IP distinta: la cuenta de intentos no se mezcla.
  ip = `203.0.113.${++ipCounter}`;
});
afterEach(() => {
  for (const name of NAMES) delete process.env[name];
});

const login = (body: unknown, from = ip) =>
  POST(
    new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
      headers: { "content-type": "application/json", "x-real-ip": from },
    }),
  );

const good = { username: ENV.ADMIN_USERNAME, password: ENV.ADMIN_PASSWORD };

test("sin variables de entorno no entra nadie y lo dice el servidor", async (t) => {
  const logged = t.mock.method(console, "error", () => {});
  for (const name of Object.keys(ENV)) delete process.env[name];

  const res = await login(good);

  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: "El acceso no está configurado." });
  assert.equal(res.headers.get("set-cookie"), null);
  assert.match(String(logged.mock.calls[0]?.arguments[0]), /Admin cerrado: falta ADMIN_USERNAME; falta ADMIN_PASSWORD; falta JWT_SECRET/);
});

test("con usuario y contraseña correctos entra y deja la cookie de sesión", async () => {
  const res = await login(good);
  assert.equal(res.status, 200);

  const cookie = res.headers.get("set-cookie") ?? "";
  assert.match(cookie, /^admin-token=/);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /Secure/i);
  assert.match(cookie, /SameSite=lax/i);
  assert.match(cookie, /Max-Age=604800/i);

  const token = decodeURIComponent(cookie.split(";")[0].split("=")[1]);
  assert.equal((await verifyAdminToken(token))?.username, ENV.ADMIN_USERNAME);
});

test("con datos incorrectos o un pedido roto no entra", async () => {
  for (const body of [{ ...good, password: "otra-clave-larga-de-prueba" }, { username: "otro", password: good.password }, {}, "esto no es json"]) {
    const res = await login(body, `198.51.100.${++ipCounter}`);
    assert.equal(res.status, 401);
    assert.equal(res.headers.get("set-cookie"), null);
  }
});

test("después de 5 intentos fallidos hay que esperar, aunque después se acierte", async () => {
  for (let i = 0; i < 5; i++) {
    assert.equal((await login({ ...good, password: `intento-fallido-numero-${i}` })).status, 401);
  }

  const blocked = await login(good);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get("retry-after"), "30");
  assert.equal(blocked.headers.get("set-cookie"), null);
  assert.match((await blocked.json()).error, /Demasiados intentos/);

  // Otra IP no queda frenada por esta.
  assert.equal((await login(good, "192.0.2.77")).status, 200);
});
