import sql from "@/app/api/utils/sql";
import { mobileAuth } from "@/app/api/utils/mobileAuth";

export async function POST(request) {
  try {
    const session = await mobileAuth(request);
    if (!session)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { year, month } = body; // '2026', '05'

    // 1. Get all doctors
    const doctors = await sql`SELECT * FROM doctors`;
    if (doctors.length === 0)
      return Response.json({ error: "No doctors found" }, { status: 400 });

    // 2. Get approved leave plans for this month
    const leaves = await sql`
      SELECT * FROM leave_plans 
      WHERE status = 'approved' 
      AND (
        TO_CHAR(start_date, 'YYYY-MM') = ${`${year}-${month}`}
        OR TO_CHAR(end_date, 'YYYY-MM') = ${`${year}-${month}`}
      )
    `;

    // 3. Simple distribution logic
    // - Every day has 2 day shifts and 2 night shifts (minimum)
    // - doctors are assigned in rotation
    // - Skip if on leave

    const daysInMonth = new Date(year, month, 0).getDate();
    const scheduleEntries = [];
    let doctorIndex = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${month}-${String(day).padStart(2, "0")}`;

      // Assign Day Shifts (2 doctors)
      let dayAssigned = 0;
      let attempts = 0;
      while (dayAssigned < 2 && attempts < doctors.length) {
        const doctor = doctors[doctorIndex % doctors.length];
        const isOnLeave = leaves.some(
          (l) =>
            doctor.id === l.doctor_id &&
            new Date(dateStr) >= new Date(l.start_date) &&
            new Date(dateStr) <= new Date(l.end_date),
        );

        if (!isOnLeave) {
          scheduleEntries.push({
            doctor_id: doctor.id,
            duty_date: dateStr,
            shift_type: "day",
          });
          dayAssigned++;
        }
        doctorIndex++;
        attempts++;
      }

      // Assign Night Shifts (2 doctors)
      let nightAssigned = 0;
      attempts = 0;
      while (nightAssigned < 2 && attempts < doctors.length) {
        const doctor = doctors[doctorIndex % doctors.length];
        const isOnLeave = leaves.some(
          (l) =>
            doctor.id === l.doctor_id &&
            new Date(dateStr) >= new Date(l.start_date) &&
            new Date(dateStr) <= new Date(l.end_date),
        );

        if (!isOnLeave) {
          scheduleEntries.push({
            doctor_id: doctor.id,
            duty_date: dateStr,
            shift_type: "night",
          });
          nightAssigned++;
        }
        doctorIndex++;
        attempts++;
      }
    }

    // 4. Batch Insert
    // Delete existing schedule for this month first to avoid duplicates
    await sql`DELETE FROM duty_schedule WHERE TO_CHAR(duty_date, 'YYYY-MM') = ${`${year}-${month}`}`;

    for (const entry of scheduleEntries) {
      await sql`
        INSERT INTO duty_schedule (doctor_id, duty_date, shift_type)
        VALUES (${entry.doctor_id}, ${entry.duty_date}, ${entry.shift_type})
      `;
    }

    return Response.json({ success: true, count: scheduleEntries.length });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
