import sql from "@/app/api/utils/sql";
import { mobileAuth } from "@/app/api/utils/mobileAuth";

export async function GET(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const rows = await sql`
      SELECT h.*, d.name as doctor_name 
      FROM handovers h
      JOIN doctors d ON h.doctor_id = d.id
      ORDER BY h.handover_date DESC, h.created_at DESC
    `;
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
    const { doctor_id, patient_details, pending_tasks } = body;

    const rows = await sql`
      INSERT INTO handovers (doctor_id, patient_details, pending_tasks)
      VALUES (${doctor_id}, ${patient_details}, ${pending_tasks})
      RETURNING *
    `;
    return Response.json(rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
