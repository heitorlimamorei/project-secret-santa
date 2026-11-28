export const SESSION_COOKIE = "amigo_oculto_session";

export const SESSION_COOKIE_MAX_AGE = 60 * 60;

function isSecureCookieContext() {
  return (
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL === "1" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.VERCEL_ENV === "preview"
  );
}

export function sessionCookieOptions(maxAge = SESSION_COOKIE_MAX_AGE) {
  return {
    httpOnly: true,
    secure: isSecureCookieContext(),
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
