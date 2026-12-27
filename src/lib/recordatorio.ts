/** Recordatorio diario en formato de calendario (.ics): funciona sin servidor. */
export function crearRecordatorio(hora: string, ahora = new Date()): string {
  const [h, m] = hora.split(':').map(Number);
  const dos = (n: number) => String(n).padStart(2, '0');
  const dia = `${ahora.getFullYear()}${dos(ahora.getMonth() + 1)}${dos(ahora.getDate())}`;
  const fin = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), h, m + 20);
  const diaFin = `${fin.getFullYear()}${dos(fin.getMonth() + 1)}${dos(fin.getDate())}`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Far-Ada//ES', 'BEGIN:VEVENT',
    'UID:recordatorio-diario@far-ada', `DTSTAMP:${ahora.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${dia}T${dos(h)}${dos(m)}00`, `DTEND:${diaFin}T${dos(fin.getHours())}${dos(fin.getMinutes())}00`,
    'RRULE:FREQ=DAILY', 'SUMMARY:Far-Ada: sesión de hoy', 'DESCRIPTION:De 15 a 20 minutos. Descansar no descarga tu racha.',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Far-Ada: sesión de hoy', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
}
