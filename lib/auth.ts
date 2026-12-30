import { SignJWT, jwtVerify } from "jose";

// Sin estas tres variables el admin no deja entrar a nadie: no hay usuario,
// contraseña ni secreto por defecto.
export const ADMIN_COOKIE = "admin-token";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
export const PASSWORD_MIN_LENGTH = 12;
export const SECRET_MIN_LENGTH = 32;

type Env = Record<string, string | undefined>;

export type AuthConfig = { secret: string; username: string; password: string };
export type AuthConfigResult =
  | { ok: true; config: AuthConfig }
  | { ok: false; problems: string[] };

export function readAuthConfig(env: Env = process.env): AuthConfigResult {
  const username = env.ADMIN_USERNAME ?? "";
  const password = env.ADMIN_PASSWORD ?? "";
  const secret = env.JWT_SECRET ?? "";
  const problems: string[] = [];

  if (!username.trim()) problems.push("falta ADMIN_USERNAME");

  if (!password) problems.push("falta ADMIN_PASSWORD");
  else if (password.length < PASSWORD_MIN_LENGTH) {
    problems.push(`ADMIN_PASSWORD tiene que tener al menos ${PASSWORD_MIN_LENGTH} caracteres`);
  }

  if (!secret) problems.push("falta JWT_SECRET");
  else if (secret.length < SECRET_MIN_LENGTH) {
    problems.push(`JWT_SECRET tiene que tener al menos ${SECRET_MIN_LENGTH} caracteres`);
  }

  return problems.length ? { ok: false, problems } : { ok: true, config: { secret, username, password } };
}

const reported = new Set<string>();

/** Deja dicho en el log del servidor por qué el admin está cerrado (una vez por causa). */
export function logAuthMisconfigured(problems: string[]) {
  const cause = problems.join("; ");
  if (reported.has(cause)) return;
  reported.add(cause);
  console.error(`[auth] Admin cerrado: ${cause}. Configurá las variables de entorno (ver programademano.md).`);
}

// La clave de firma depende también de la contraseña: cambiarla cierra las
// sesiones que estaban abiertas.
function signingKey(config: AuthConfig) {
  return new TextEncoder().encode(`${config.secret}\u0000programa-de-mano:admin:${config.password}`);
}

// Compara sin cortar en la primera diferencia: el tiempo que tarda no dice
// cuántos caracteres se acertaron.
async function sameText(a: string, b: string) {
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const x = new Uint8Array(left);
  const y = new Uint8Array(right);
  let difference = 0;
  for (let i = 0; i < x.length; i++) difference |= x[i] ^ y[i];
  return difference === 0;
}

export async function checkAdminCredentials(username: unknown, password: unknown, config: AuthConfig) {
  if (typeof username !== "string" || typeof password !== "string") return false;
  const [userOk, passwordOk] = await Promise.all([
    sameText(username, config.username),
    sameText(password, config.password),
  ]);
  return userOk && passwordOk;
}

export async function createAdminToken(config: AuthConfig) {
  return new SignJWT({ username: config.username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(signingKey(config));
}

export async function verifyAdminToken(token: string | undefined, env: Env = process.env) {
  const auth = readAuthConfig(env);
  if (auth.ok === false) {
    logAuthMisconfigured(auth.problems);
    return null;
  }
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, signingKey(auth.config), { algorithms: ["HS256"] });
    return payload.username === auth.config.username ? payload : null;
  } catch {
    return null;
  }
}

export function adminCookieOptions(env: Env = process.env) {
  return {
    httpOnly: true,
    // Solo se relaja en desarrollo local, donde no hay https.
    secure: env.NODE_ENV !== "development",
    sameSite: "lax" as const,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  };
}
