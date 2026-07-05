import sql from "@/app/api/utils/sql";
import { mobileAuth } from "@/app/api/utils/mobileAuth";

export async function GET(request) {
  try {
    // Public endpoint — no auth required
    const rows = await sql`SELECT * FROM leave_types ORDER BY name ASC`;
    return Response.json(rows);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { name, total_balance, monthly_accrual, color, no_clubbing_with } =
      body;

    const rows = await sql`
      INSERT INTO leave_types (name, total_balance, monthly_accrual, color, no_clubbing_with)
      VALUES (${name}, ${total_balance}, ${monthly_accrual}, ${color || "#2563EB"}, ${JSON.stringify(no_clubbing_with || [])})
      RETURNING *
    `;

    // Auto-create balances for all existing doctors
    const doctors = await sql`SELECT id FROM doctors`;
    for (const doc of doctors) {
      await sql`
        INSERT INTO leave_balances (doctor_id, leave_type_id, balance)
        VALUES (${doc.id}, ${rows[0].id}, ${total_balance})
        ON CONFLICT (doctor_id, leave_type_id) DO NOTHING
      `;
    }

    return Response.json(rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const {
      id,
      name,
      total_balance,
      monthly_accrual,
      color,
      no_clubbing_with,
    } = body;

    const rows = await sql`
      UPDATE leave_types
      SET name = ${name}, total_balance = ${total_balance}, monthly_accrual = ${monthly_accrual},
          color = ${color || "#2563EB"}, no_clubbing_with = ${JSON.stringify(no_clubbing_with || [])}
      WHERE id = ${id}
      RETURNING *
    `;
    return Response.json(rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    await sql`DELETE FROM leave_types WHERE id = ${id}`;
    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
