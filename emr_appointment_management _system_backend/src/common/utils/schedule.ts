import { IDoctor } from '../../modules/doctors/doctor.model';

export const isDoctorWorkingOnDay = (
  doctor: Pick<IDoctor, 'workingDays' | 'sessionTimings'>,
  day: string
): boolean => {
  if (!doctor.workingDays?.includes(day)) return false;
  // Fallback: if session doesn't specify a day, assume it's a generic schedule (legacy DB entries)
  return Boolean(doctor.sessionTimings?.some((s) => s.day === day || !s.day));
};

export const isDoctorAvailableAt = (
  doctor: Pick<IDoctor, 'workingDays' | 'sessionTimings' | 'breakTimings'>,
  day: string,
  time: string
): boolean => {
  if (!isDoctorWorkingOnDay(doctor, day)) return false;

  const session = doctor.sessionTimings!.find((s) => s.day === day || !s.day)!;

  if (time < session.start || time >= session.end) return false;

  for (const brk of doctor.breakTimings ?? []) {
    if (time >= brk.start && time < brk.end) return false;
  }

  return true;
};

export const getDayNameFromDate = (dateStr: string): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date(`${dateStr}T00:00:00`).getDay()] ?? '';
};
