import {
  ADMIN_COOKIE,
  adminCookieOptions,
  checkAdminCredentials,
  createAdminToken,
  logAuthMisconfigured,
  readAuthConfig,
} from "@/lib/auth";
import { getAttemptStore } from "@/lib/attemptStore";
import { clearAttempts, clientIp, registerAttempt } from "@/lib/rateLimit";
import { NextRequest, NextResponse } from "next/server";

function formatWait(seconds: number) {
  if (seconds < 60) return `${seconds} segundos`;
  const minutes = Math.ceil(seconds / 60);
  return minutes === 1 ? "1 minuto" : `${minutes} minutos`;
}

export async function POST(request: NextRequest) {
  const auth = readAuthConfig();
  if (auth.ok === false) {
    logAuthMisconfigured(auth.problems);
    return NextResponse.json({ error: "El acceso no está configurado." }, { status: 503 });
  }

  // El intento se cuenta antes de mirar la contraseña.
  const ip = clientIp(request.headers);
  const store = getAttemptStore();
  let decision;
  try {
    decision = await registerAttempt(store, ip);
  } catch (error) {
    // Sin poder contar intentos no se prueba ninguna contraseña.
    console.error("[auth] No se pudo registrar el intento de entrada:", error);
    return NextResponse.json({ error: "No se pudo verificar. Probá de nuevo." }, { status: 503 });
  }

  if (!decision.allowed) {
    if (decision.scope === "global") {
      console.warn("[auth] Techo global de intentos de entrada alcanzado: admin en pausa.");
    }
    return NextResponse.json(
      {
        error: `Demasiados intentos. Probá de nuevo en ${formatWait(decision.retryAfterSeconds)}.`,
        retryAfter: decision.retryAfterSeconds,
      },
      { status: 429, headers: { "Retry-After": String(decision.retryAfterSeconds) } },
    );
  }

  // Un body malformado es un intento fallido, no un error del servidor.
  const body = await request.json().catch(() => null);
  if (!(await checkAdminCredentials(body?.username, body?.password, auth.config))) {
    return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 });
  }

  await clearAttempts(store, ip).catch((error) => {
    console.error("[auth] No se pudo limpiar la cuenta de intentos:", error);
  });

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, await createAdminToken(auth.config), adminCookieOptions());
  return response;
}
