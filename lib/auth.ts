import { SignJWT, jwtVerify } from "jose";

// Sin valores de reserva: el repo es público. Si falta la variable, no entra nadie.
function required(value: string | undefined, name: string) {
  if (!value) throw new Error(`Falta la variable de entorno ${name}`);
  return value;
}

function getSecret() {
  return new TextEncoder().encode(
    required(process.env.JWT_SECRET, "JWT_SECRET"),
  );
}

export async function createAdminToken(username: string) {
  return new SignJWT({ username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifyAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload;
  } catch {
    return null;
  }
}

export function checkAdminCredentials(username: string, password: string) {
  const validUsername = required(process.env.ADMIN_USERNAME, "ADMIN_USERNAME");
  const validPassword = required(process.env.ADMIN_PASSWORD, "ADMIN_PASSWORD");

  return username === validUsername && password === validPassword;
}
