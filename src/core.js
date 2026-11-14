export class WallTimeError extends Error {
  constructor(message) {
    super(message);
    this.name = 'WallTimeError';
  }
}

const MINUTES_PER_DAY = 24 * 60;

function normalizeMinutes(totalMinutes) {
  const wrapped = totalMinutes % MINUTES_PER_DAY;
  return wrapped < 0 ? wrapped + MINUTES_PER_DAY : wrapped;
}

export function parseTime(timeString) {
  if (typeof timeString !== 'string') {
    throw new WallTimeError('Time must be a string in HH:MM format');
  }
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeString);
  if (!match) {
    throw new WallTimeError('Time must be in HH:MM format');
  }
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (hours < 0 || hours > 23) {
    throw new WallTimeError('Hours must be between 0 and 23');
  }
  if (minutes < 0 || minutes > 59) {
    throw new WallTimeError('Minutes must be between 0 and 59');
  }
  return hours * 60 + minutes;
}

export function formatTime(totalMinutes) {
  const normalized = normalizeMinutes(totalMinutes);
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function addMinutes(timeString, deltaMinutes) {
  if (!Number.isInteger(deltaMinutes)) {
    throw new WallTimeError('Delta minutes must be an integer');
  }
  const base = parseTime(timeString);
  return formatTime(base + deltaMinutes);
}

export function addHours(timeString, deltaHours) {
  if (!Number.isInteger(deltaHours)) {
    throw new WallTimeError('Delta hours must be an integer');
  }
  return addMinutes(timeString, deltaHours * 60);
}
