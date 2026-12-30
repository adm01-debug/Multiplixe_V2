// INT-002: Integração com Google Calendar.
// OAuth com o Google só pode ser habilitado com o app OAuth do dono do negócio
// (mesma dependência do INT-003), então a entrega funciona sem token: geramos
// o link de template do Google Agenda e um arquivo .ics (Google/Outlook/Apple).

export interface CalendarEvento {
  titulo: string;
  descricao?: string;
  inicio: Date;
  duracaoMinutos: number;
  local?: string;
}

const paraUtcCompacto = (d: Date) =>
  d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

const addMinutos = (d: Date, minutos: number) => new Date(d.getTime() + minutos * 60000);

/** Link que abre o Google Agenda com o evento pré-preenchido. */
export function linkGoogleAgenda(evento: CalendarEvento): string {
  const fim = addMinutos(evento.inicio, evento.duracaoMinutos);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: evento.titulo,
    dates: `${paraUtcCompacto(evento.inicio)}/${paraUtcCompacto(fim)}`,
  });
  if (evento.descricao) params.set("details", evento.descricao);
  if (evento.local) params.set("location", evento.local);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Conteúdo .ics (RFC 5545) do evento, para download em Outlook/Apple Calendário. */
export function gerarIcs(evento: CalendarEvento): string {
  const fim = addMinutos(evento.inicio, evento.duracaoMinutos);
  const escapar = (texto: string) =>
    texto.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Multiplixe//INT-002//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${paraUtcCompacto(evento.inicio)}-${crypto.randomUUID()}@multiplixe`,
    `DTSTAMP:${paraUtcCompacto(new Date())}`,
    `DTSTART:${paraUtcCompacto(evento.inicio)}`,
    `DTEND:${paraUtcCompacto(fim)}`,
    `SUMMARY:${escapar(evento.titulo)}`,
  ];
  if (evento.descricao) linhas.push(`DESCRIPTION:${escapar(evento.descricao)}`);
  if (evento.local) linhas.push(`LOCATION:${escapar(evento.local)}`);
  linhas.push("END:VEVENT", "END:VCALENDAR");
  return linhas.join("\r\n");
}

/** Baixa o .ics do evento no navegador. */
export function baixarIcs(evento: CalendarEvento, nomeArquivo = "estudo.ics") {
  const blob = new Blob([gerarIcs(evento)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Formata uma data no formato aceito por <input type="datetime-local"> (hora local). */
export function paraValorLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Próximo horário livre sugerido: amanhã às 09:00 (data local). */
export function sugestaoDeHorario(base = new Date()): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d;
}
