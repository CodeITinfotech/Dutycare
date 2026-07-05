import sql from "@/app/api/utils/sql";
import { mobileAuth } from "@/app/api/utils/mobileAuth";

export async function GET(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");

    let rows;
    if (doctorId) {
      rows = await sql`
        SELECT lp.*, d.name as doctor_name, lt.name as leave_type_name, lt.color as leave_type_color
        FROM leave_plans lp
        JOIN doctors d ON lp.doctor_id = d.id
        LEFT JOIN leave_types lt ON lp.leave_type_id = lt.id
        WHERE lp.doctor_id = ${doctorId}
        ORDER BY lp.start_date DESC
      `;
    } else {
      rows = await sql`
        SELECT lp.*, d.name as doctor_name, lt.name as leave_type_name, lt.color as leave_type_color
        FROM leave_plans lp
        JOIN doctors d ON lp.doctor_id = d.id
        LEFT JOIN leave_types lt ON lp.leave_type_id = lt.id
        ORDER BY lp.start_date DESC
      `;
    }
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
    const { doctor_id, start_date, end_date, notes, leave_type_id } = body;

    if (!doctor_id || !start_date || !end_date) {
      return Response.json(
        { error: "doctor_id, start_date and end_date are required" },
        { status: 400 },
      );
    }

    // Calculate number of days
    const start = new Date(start_date);
    const end = new Date(end_date);
    const numDays = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Validate and debit leave balance if leave type selected
    if (leave_type_id) {
      // Check balance
      const balanceRows = await sql`
        SELECT lb.balance, lt.name, lt.no_clubbing_with
        FROM leave_balances lb
        JOIN leave_types lt ON lb.leave_type_id = lt.id
        WHERE lb.doctor_id = ${doctor_id} AND lb.leave_type_id = ${leave_type_id}
      `;

      if (balanceRows.length === 0) {
        return Response.json(
          { error: "Leave balance not found for this leave type" },
          { status: 400 },
        );
      }

      const { balance, name: typeName, no_clubbing_with } = balanceRows[0];
      if (parseFloat(balance) < numDays) {
        return Response.json(
          {
            error: `Insufficient ${typeName} balance. Available: ${parseFloat(balance).toFixed(1)} days, Required: ${numDays} days.`,
            code: "INSUFFICIENT_BALANCE",
            available: parseFloat(balance),
            required: numDays,
          },
          { status: 422 },
        );
      }

      // Check clubbing rules — look for overlapping approved/pending leaves of disallowed types
      const clubbingBlacklist = Array.isArray(no_clubbing_with)
        ? no_clubbing_with
        : JSON.parse(no_clubbing_with || "[]");
      if (clubbingBlacklist.length > 0) {
        const overlapping = await sql`
          SELECT lp.id, lt.name as leave_type_name
          FROM leave_plans lp
          JOIN leave_types lt ON lp.leave_type_id = lt.id
          WHERE lp.doctor_id = ${doctor_id}
            AND lp.status IN ('pending', 'approved')
            AND lt.name = ANY(${clubbingBlacklist})
            AND lp.start_date <= ${end_date}
            AND lp.end_date >= ${start_date}
        `;
        if (overlapping.length > 0) {
          const conflictName = overlapping[0].leave_type_name;
          return Response.json(
            {
              error: `${typeName} cannot be combined with ${conflictName} on overlapping dates.`,
              code: "CLUBBING_VIOLATION",
            },
            { status: 422 },
          );
        }
      }

      // Debit balance
      await sql`
        UPDATE leave_balances
        SET balance = balance - ${numDays}, updated_at = NOW()
        WHERE doctor_id = ${doctor_id} AND leave_type_id = ${leave_type_id}
      `;
    }

    const rows = await sql`
      INSERT INTO leave_plans (doctor_id, start_date, end_date, notes, leave_type_id)
      VALUES (${doctor_id}, ${start_date}, ${end_date}, ${notes || null}, ${leave_type_id || null})
      RETURNING *
    `;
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
    const { id, status } = body;

    const rows = await sql`
      UPDATE leave_plans SET status = ${status}
      WHERE id = ${id}
      RETURNING *
    `;

    // If rejecting, refund the leave balance
    if (status === "rejected" && rows[0]?.leave_type_id) {
      const leave = rows[0];
      const start = new Date(leave.start_date);
      const end = new Date(leave.end_date);
      const numDays = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
      await sql`
        UPDATE leave_balances
        SET balance = balance + ${numDays}, updated_at = NOW()
        WHERE doctor_id = ${leave.doctor_id} AND leave_type_id = ${leave.leave_type_id}
      `;
    }

    return Response.json(rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
