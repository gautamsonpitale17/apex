/**
 * Whether the gym is open at `now` (browser local time).
 * Mon–Sat: 5:00–11:00 AM and 4:00–10:00 PM. Sunday: closed.
 */
export function isGymOpen(now = new Date()) {
  if (now.getDay() === 0) return false;
  const minutes = now.getHours() * 60 + now.getMinutes();
  const morning = minutes >= 5 * 60 && minutes < 11 * 60;
  const evening = minutes >= 16 * 60 && minutes < 22 * 60;
  return morning || evening;
}
