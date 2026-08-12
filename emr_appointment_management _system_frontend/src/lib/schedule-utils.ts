import type { Doctor } from "../hooks/useDoctors";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function getDayName(dateStr: string): string {
  return DAYS[new Date(`${dateStr}T00:00:00`).getDay()] ?? "";
}

export function to24h(time12: string): string {
  const match = time12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return time12;
  let hours = parseInt(match[1]!, 10);
  const minutes = match[2]!;
  const period = match[3]!.toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

export function to12h(time24: string): string {
  const [h, m] = time24.split(":");
  let hours = parseInt(h!, 10);
  const period = hours >= 12 ? "PM" : "AM";
  if (hours > 12) hours -= 12;
  if (hours === 0) hours = 12;
  return `${hours}:${m} ${period}`;
}

export function getCurrentTime24(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function isDoctorAvailableAt(doctor: Doctor, day: string, time24: string): boolean {
  if (!doctor.workingDays?.includes(day)) return false;
  // Fallback to the first schedule if day is missing (legacy database records)
  const session = doctor.sessionTimings?.find((s) => s.day === day || !s.day) || doctor.sessionTimings?.[0];
  if (!session) return false;
  if (time24 < session.start || time24 >= session.end) return false;
  for (const brk of doctor.breakTimings ?? []) {
    if (time24 >= brk.start && time24 < brk.end) return false;
  }
  return true;
}

export function generateTimeSlots(doctor: Doctor, day: string): string[] {
  // Fallback to the first schedule if day is missing (legacy database records)
  const session = doctor.sessionTimings?.find((s) => s.day === day || !s.day) || doctor.sessionTimings?.[0];
  if (!session || !doctor.workingDays?.includes(day)) return [];

  const slots: string[] = [];
  const duration = doctor.slotDuration ?? 15;
  const [startH, startM] = session.start.split(":").map(Number);
  const [endH, endM] = session.end.split(":").map(Number);
  let cursor = startH! * 60 + startM!;

  const endMinutes = endH! * 60 + endM!;
  while (cursor + duration <= endMinutes) {
    const h = Math.floor(cursor / 60);
    const m = cursor % 60;
    const time24 = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const inBreak = (doctor.breakTimings ?? []).some(
      (brk) => time24 >= brk.start && time24 < brk.end
    );
    if (!inBreak) slots.push(to12h(time24));
    cursor += duration;
  }
  return slots;
}
