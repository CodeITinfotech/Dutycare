import sql from "@/app/api/utils/sql";
import { mobileAuth } from "@/app/api/utils/mobileAuth";

export async function GET(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month"); // 'YYYY-MM'
    const doctorId = searchParams.get("doctorId");

    let query = `
      SELECT ds.*, d.name as doctor_name, d.role as doctor_role
      FROM duty_schedule ds
      JOIN doctors d ON ds.doctor_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (month) {
      query += ` AND TO_CHAR(ds.duty_date, 'YYYY-MM') = $${params.length + 1}`;
      params.push(month);
    }

    if (doctorId) {
      query += ` AND ds.doctor_id = $${params.length + 1}`;
      params.push(doctorId);
    }

    query += " ORDER BY ds.duty_date ASC, ds.shift_type ASC";

    const rows = await sql(query, params);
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
    const { doctor_id, duty_date, shift_type, notes } = body;

    const rows = await sql`
      INSERT INTO duty_schedule (doctor_id, duty_date, shift_type, notes)
      VALUES (${doctor_id}, ${duty_date}, ${shift_type}, ${notes})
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
    const { id, doctor_id, shift_type, notes, status } = body;

    const setClauses = [];
    const values = [];

    if (doctor_id) {
      setClauses.push(`doctor_id = $${values.length + 1}`);
      values.push(doctor_id);
    }
    if (shift_type) {
      setClauses.push(`shift_type = $${values.length + 1}`);
      values.push(shift_type);
    }
    if (notes !== undefined) {
      setClauses.push(`notes = $${values.length + 1}`);
      values.push(notes);
    }
    if (status) {
      setClauses.push(`status = $${values.length + 1}`);
      values.push(status);
    }

    if (setClauses.length === 0)
      return Response.json({ error: "No fields to update" }, { status: 400 });

    const query = `UPDATE duty_schedule SET ${setClauses.join(", ")} WHERE id = $${values.length + 1} RETURNING *`;
    const rows = await sql(query, [...values, id]);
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

    if (!id) return Response.json({ error: "ID required" }, { status: 400 });

    await sql`DELETE FROM duty_schedule WHERE id = ${id}`;
    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
