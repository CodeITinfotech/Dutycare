import { auth } from "@/auth";
import { encode } from "@auth/core/jwt";

export async function GET(request) {
  const session = await auth();

  if (!session?.user?.email) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Encode a fresh JWT with a fixed mobile salt so mobileAuth can always decode it.
  // This is needed because auth.js uses a database adapter (not JWT sessions),
  // so getToken() returns null — we sign our own token instead.
  const token = await encode({
    token: {
      sub: String(session.user.id),
      email: session.user.email,
      name: session.user.name,
    },
    secret: process.env.AUTH_SECRET,
    salt: "mobile-session-token",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });

  return new Response(
    JSON.stringify({
      jwt: token,
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
      },
    }),
    { headers: { "Content-Type": "application/json" } },
  );
}
