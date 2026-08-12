"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDayNameFromDate = exports.isDoctorAvailableAt = exports.isDoctorWorkingOnDay = void 0;
const isDoctorWorkingOnDay = (doctor, day) => {
    if (!doctor.workingDays?.includes(day))
        return false;
    // Fallback: if session doesn't specify a day, assume it's a generic schedule (legacy DB entries)
    return Boolean(doctor.sessionTimings?.some((s) => s.day === day || !s.day));
};
exports.isDoctorWorkingOnDay = isDoctorWorkingOnDay;
const isDoctorAvailableAt = (doctor, day, time) => {
    if (!(0, exports.isDoctorWorkingOnDay)(doctor, day))
        return false;
    const session = doctor.sessionTimings.find((s) => s.day === day || !s.day);
    if (time < session.start || time >= session.end)
        return false;
    for (const brk of doctor.breakTimings ?? []) {
        if (time >= brk.start && time < brk.end)
            return false;
    }
    return true;
};
exports.isDoctorAvailableAt = isDoctorAvailableAt;
const getDayNameFromDate = (dateStr) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date(`${dateStr}T00:00:00`).getDay()] ?? '';
};
exports.getDayNameFromDate = getDayNameFromDate;
