// INT-002: Integração com Google Calendar.
// Cobre as quatro sub-tarefas do plano: (2) eventos de estudo agendados,
// (3) lembrete antes do prazo do curso e (4) bloqueio de horário para estudar.
// Sem OAuth: usa o link de template do Google Agenda e o .ics para Outlook/Apple.
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CalendarPlus,
  Download,
  CalendarClock,
  BellRing,
  Lock,
} from "lucide-react";
import {
  CalendarEvento,
  baixarIcs,
  linkGoogleAgenda,
  sugestaoDeHorario,
  paraValorLocal,
} from "@/lib/calendarLinks";
import { toast } from "sonner";

interface StudySchedulerProps {
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  durationMinutes: number;
  createdAt?: string | null;
}

const DIAS_PRAZO_PADRAO = 7;

const StudyScheduler = ({
  courseId,
  courseTitle,
  courseSlug,
  durationMinutes,
  createdAt,
}: StudySchedulerProps) => {
  const [quando, setQuando] = useState(() => paraValorLocal(sugestaoDeHorario()));
  const inicio = useMemo(() => new Date(quando), [quando]);
  const invalido = Number.isNaN(inicio.getTime());
  const duracao = Math.max(15, Math.round(durationMinutes || 30));

  const urlDoCurso = `${window.location.origin}/curso/${courseSlug}`;

  const evento = useMemo<CalendarEvento | null>(() => {
    if (invalido) return null;
    return {
      titulo: `Estudar: ${courseTitle}`,
      descricao: `Sessão de estudo agendada no Multiplixe.\nAbra o curso: ${urlDoCurso}`,
      inicio,
      duracaoMinutos: duracao,
      local: "Multiplixe · on-line",
    };
  }, [invalido, inicio, duracao, courseTitle, urlDoCurso]);

  const eventoDeLembrete = useMemo<CalendarEvento | null>(() => {
    if (!createdAt) return null;
    const prazo = new Date(createdAt);
    if (Number.isNaN(prazo.getTime())) return null;
    prazo.setDate(prazo.getDate() + DIAS_PRAZO_PADRAO);
    prazo.setHours(9, 0, 0, 0);
    return {
      titulo: `Prazo do curso: ${courseTitle}`,
      descricao: `Meta de conclusão do curso no Multiplixe. Curso: ${urlDoCurso}`,
      inicio: prazo,
      duracaoMinutos: 15,
    };
  }, [createdAt, courseTitle, urlDoCurso]);

  const eventoDeBloqueio = useMemo<CalendarEvento | null>(() => {
    if (invalido) return null;
    return {
      titulo: `Ocupado — estudando ${courseTitle}`,
      descricao: "Horário bloqueado para estudo (Multiplixe).",
      inicio,
      duracaoMinutos: duracao,
      local: "Multiplixe · on-line",
    };
  }, [invalido, inicio, duracao, courseTitle]);

  const abrir = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleAgendar = () => {
    if (!evento) {
      toast.error("Informe uma data e hora válidas");
      return;
    }
    abrir(linkGoogleAgenda(evento));
    toast.success("Abrindo o Google Agenda com a sessão de estudo");
  };

  const handleBaixar = () => {
    if (!evento) {
      toast.error("Informe uma data e hora válidas");
      return;
    }
    baixarIcs(evento, `estudo-${courseSlug}.ics`);
    toast.success("Arquivo .ics gerado para Outlook/Apple Calendário");
  };

  return (
    <div className="rounded-[2rem] bg-card border border-border/50 p-6 neon-card space-y-4" data-course-id={courseId}>
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10">
          <CalendarClock className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-display font-bold text-foreground">Agendar estudo</h3>
          <p className="text-sm text-muted-foreground">
            Reserve {duracao} min no Google Agenda. {createdAt ? `Defina o prazo de conclusão para ${DIAS_PRAZO_PADRAO} dias.` : ""}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
        <label className="flex-1 space-y-1.5">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">Início da sessão</span>
          <input
            type="datetime-local"
            value={quando}
            onChange={(e) => setQuando(e.target.value)}
            aria-label="Data e hora da sessão de estudo"
            className="w-full rounded-xl border border-border/60 bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </label>
        <Button onClick={handleAgendar} className="rounded-xl neon-button" disabled={invalido}>
          <CalendarPlus className="h-4 w-4 mr-2" />Google Agenda
        </Button>
        <Button variant="outline" onClick={handleBaixar} className="rounded-xl neon-border" disabled={invalido}>
          <Download className="h-4 w-4 mr-2" />Baixar .ics
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {eventoDeLembrete && (
          <Button
            variant="ghost"
            size="sm"
            className="rounded-xl neon-border"
            onClick={() => abrir(linkGoogleAgenda(eventoDeLembrete))}
          >
            <BellRing className="h-4 w-4 mr-2" />Lembrete do prazo ({DIAS_PRAZO_PADRAO} dias)
          </Button>
        )}
        {eventoDeBloqueio && (
          <Button
            variant="ghost"
            size="sm"
            className="rounded-xl neon-border"
            onClick={() => abrir(linkGoogleAgenda(eventoDeBloqueio))}
          >
            <Lock className="h-4 w-4 mr-2" />Bloquear horário
          </Button>
        )}
      </div>
    </div>
  );
};

export default StudyScheduler;
