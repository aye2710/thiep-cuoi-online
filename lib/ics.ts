function escapeIcsText(input: string): string {
  return input
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function parseTimeHm(timeStr: string | null | undefined, fallbackHour: number): [number, number] {
  if (!timeStr) return [fallbackHour, 0];
  const m = /^(\d{1,2}):(\d{2})/.exec(timeStr.trim());
  if (!m) return [fallbackHour, 0];
  const hh = Math.min(23, Math.max(0, parseInt(m[1], 10)));
  const mm = Math.min(59, Math.max(0, parseInt(m[2], 10)));
  return [hh, mm];
}

function formatIcsUtc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

/**
 * Tạo nội dung file .ics (RFC 5545) cho sự kiện cưới theo múi giờ Việt Nam (UTC+7).
 */
export function buildEventIcs(params: {
  uid: string;
  title: string;
  coupleLabel: string;
  eventDate: string; // YYYY-MM-DD
  startTime?: string | null;
  endTime?: string | null;
  venueName: string;
  address: string;
  mapUrl?: string | null;
  dresscode?: string | null;
}): string {
  const [y, m, d] = params.eventDate.split("-").map((v) => parseInt(v, 10));
  const [startH, startMin] = parseTimeHm(params.startTime, 11);
  const [endH, endMin] = params.endTime
    ? parseTimeHm(params.endTime, startH + 2)
    : [Math.min(23, startH + 2), startMin];

  // Quy đổi từ giờ Việt Nam (UTC+7) sang UTC để tương thích 100% Apple Calendar & Google Calendar
  const startUtc = new Date(Date.UTC(y, m - 1, d, startH - 7, startMin, 0));
  const endUtc = new Date(Date.UTC(y, m - 1, d, endH - 7, endMin, 0));
  if (endUtc <= startUtc) {
    endUtc.setUTCHours(startUtc.getUTCHours() + 2);
  }

  const summary = `${params.title} — ${params.coupleLabel}`;
  const location = `${params.venueName}, ${params.address}`;
  const descParts = [
    `Trân trọng kính mời bạn tham dự ${params.title} của ${params.coupleLabel}.`,
    `Địa điểm: ${location}`,
  ];
  if (params.dresscode) descParts.push(`Dresscode: ${params.dresscode}`);
  if (params.mapUrl) descParts.push(`Bản đồ Google Maps: ${params.mapUrl}`);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Thiep Cuoi Online//Wedding Invitation//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${params.uid}@thiepcuoi.vn`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(startUtc)}`,
    `DTEND:${formatIcsUtc(endUtc)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(descParts.join("\n"))}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`Sắp đến giờ ${summary}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}
