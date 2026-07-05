import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session) {
      return Response.redirect(new URL("/account/signin", request.url));
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role") || "doctor";
    const callbackUrl = searchParams.get("callbackUrl") || "/api/auth/token";

    const name = session.user?.name || "";
    const email = session.user?.email || "";

    if (!email) {
      return Response.json({ error: "No email in session" }, { status: 400 });
    }

    // Upsert doctor record
    const existing = await sql`SELECT id FROM doctors WHERE email = ${email}`;
    if (existing.length > 0) {
      await sql`
        UPDATE doctors
        SET name = ${name}, role = ${role}
        WHERE email = ${email}
      `;
    } else {
      await sql`
        INSERT INTO doctors (name, email, role, specialization)
        VALUES (${name}, ${email}, ${role}, '')
      `;
    }

    // Server-side redirect — WebView intercepts this reliably
    return Response.redirect(new URL(callbackUrl, request.url));
  } catch (err) {
    console.error("Onboarding complete error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
