import sql from "@/app/api/utils/sql";
import { mobileAuth } from "@/app/api/utils/mobileAuth";

export async function GET(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (email) {
      const rows =
        await sql`SELECT * FROM doctors WHERE email = ${email} LIMIT 1`;
      return Response.json(rows[0] || null);
    }

    const rows = await sql`SELECT * FROM doctors ORDER BY name ASC`;
    return Response.json(rows);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    // Profile self-update — no auth required; email is the unique key
    const body = await request.json();
    const { name, email, role, specialization } = body;

    if (!email)
      return Response.json({ error: "Email required" }, { status: 400 });

    // Check if already exists
    const existing = await sql`SELECT id FROM doctors WHERE email = ${email}`;
    if (existing.length > 0) {
      const updated = await sql`
        UPDATE doctors 
        SET name = ${name}, role = ${role || "doctor"}, specialization = ${specialization || ""}
        WHERE email = ${email}
        RETURNING *
      `;
      return Response.json(updated[0]);
    }

    const rows = await sql`
      INSERT INTO doctors (name, email, role, specialization)
      VALUES (${name}, ${email}, ${role || "doctor"}, ${specialization || ""})
      RETURNING *
    `;
    return Response.json(rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
