/**
 * mobileAuth — drop-in replacement for auth() that works for:
 *   - Web browser / WebView (reads NextAuth session cookie)
 *   - Native mobile app (reads Authorization: Bearer <jwt> header)
 */
import { auth } from "@/auth";
import { decode } from "@auth/core/jwt";
import sql from "@/app/api/utils/sql";

export async function mobileAuth(request) {
  // 1. Try cookie-based NextAuth session (web / WebView)
  try {
    const session = await auth();
    if (session) return session;
  } catch (_) {
    /* fall through */
  }

  // 2. Try Bearer token
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  // 2a. Try JWT (from OAuth / WebView flow — created by /api/auth/token)
  try {
    const decoded = await decode({
      token,
      secret: process.env.AUTH_SECRET,
      salt: "mobile-session-token",
    });
    if (decoded?.email) {
      return {
        user: {
          id: String(decoded.sub),
          email: decoded.email,
          name: decoded.name,
        },
      };
    }
  } catch (_) {
    /* not a JWT — fall through to session token check */
  }

  // 2b. Try session token (from native email/password sign-up / sign-in)
  try {
    const rows = await sql`
      SELECT u.id, u.name, u.email
      FROM auth_sessions s
      JOIN auth_users u ON u.id = s."userId"
      WHERE s."sessionToken" = ${token} AND s.expires > NOW()
      LIMIT 1
    `;
    if (rows.length > 0) {
      const u = rows[0];
      return { user: { id: String(u.id), email: u.email, name: u.name } };
    }
  } catch (err) {
    console.error("[mobileAuth] Session token lookup error:", err);
  }

  return null;
}
