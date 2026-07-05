import sql from "@/app/api/utils/sql";
import { mobileAuth } from "@/app/api/utils/mobileAuth";

export async function GET(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");

    let query = `
      SELECT sr.*, 
             ds.duty_date, ds.shift_type,
             req.name as requester_name,
             tar.name as target_name
      FROM swap_requests sr
      JOIN duty_schedule ds ON sr.schedule_id = ds.id
      JOIN doctors req ON sr.requester_id = req.id
      JOIN doctors tar ON sr.target_doctor_id = tar.id
      WHERE 1=1
    `;
    const params = [];

    if (doctorId) {
      query += ` AND (sr.requester_id = $${params.length + 1} OR sr.target_doctor_id = $${params.length + 1})`;
      params.push(doctorId);
    }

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
    const { schedule_id, requester_id, target_doctor_id } = body;

    const rows = await sql`
      INSERT INTO swap_requests (schedule_id, requester_id, target_doctor_id)
      VALUES (${schedule_id}, ${requester_id}, ${target_doctor_id})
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
    const { id, status } = body; // 'accepted', 'rejected'

    if (status === "accepted") {
      // Perform the swap in duty_schedule
      const swapRows = await sql`SELECT * FROM swap_requests WHERE id = ${id}`;
      const swap = swapRows[0];

      await sql`
        UPDATE duty_schedule 
        SET doctor_id = ${swap.target_doctor_id}, status = 'swapped'
        WHERE id = ${swap.schedule_id}
      `;
    }

    const rows = await sql`
      UPDATE swap_requests SET status = ${status}
      WHERE id = ${id}
      RETURNING *
    `;
    return Response.json(rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
