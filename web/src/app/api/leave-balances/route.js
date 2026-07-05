import sql from "@/app/api/utils/sql";
import { mobileAuth } from "@/app/api/utils/mobileAuth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");

    if (!doctorId) {
      return Response.json({ error: "doctorId required" }, { status: 400 });
    }

    // Ensure balances exist for all leave types for this doctor
    const types = await sql`SELECT * FROM leave_types`;
    for (const lt of types) {
      await sql`
        INSERT INTO leave_balances (doctor_id, leave_type_id, balance)
        VALUES (${doctorId}, ${lt.id}, ${lt.total_balance})
        ON CONFLICT (doctor_id, leave_type_id) DO NOTHING
      `;
    }

    const rows = await sql`
      SELECT lb.*, lt.name, lt.color, lt.total_balance as max_balance, lt.monthly_accrual, lt.no_clubbing_with
      FROM leave_balances lb
      JOIN leave_types lt ON lb.leave_type_id = lt.id
      WHERE lb.doctor_id = ${doctorId}
      ORDER BY lt.name ASC
    `;
    return Response.json(rows);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { doctor_id, leave_type_id, balance } = body;

    if (doctor_id == null || leave_type_id == null || balance == null) {
      return Response.json(
        { error: "doctor_id, leave_type_id and balance are required" },
        { status: 400 },
      );
    }

    // Upsert the balance
    const rows = await sql`
      INSERT INTO leave_balances (doctor_id, leave_type_id, balance)
      VALUES (${doctor_id}, ${leave_type_id}, ${balance})
      ON CONFLICT (doctor_id, leave_type_id)
      DO UPDATE SET balance = ${balance}, updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    return Response.json(rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
