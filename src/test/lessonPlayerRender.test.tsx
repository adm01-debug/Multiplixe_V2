import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";

const CURSO = { id: "curso-1", title: "Curso de Teste", slug: "curso-teste" };
const AULA = {
  id: "aula-1",
  title: "Aula Um de Teste",
  description: "Descricao da aula",
  video_url: null,
  duration_seconds: 600,
  order_index: 1,
  is_free: true,
  course_id: "curso-1",
  chapters: null,
};

const hoisted = vi.hoisted(() => {
  const estado = { resolver: null as null | (() => void) };
  const espera = () => new Promise<void>((resolve) => { estado.resolver = resolve; });

  const resultado = (data: unknown) => ({ data, error: null });
  const criarConsulta = (nome: string) => {
    const chain: Record<string, unknown> = {};
    const passthrough = () => chain;
    chain.eq = passthrough;
    chain.order = passthrough;
    chain.limit = passthrough;
    chain.maybeSingle = async () => resultado(nome === "courses" ? CURSO : nome === "lessons" ? null : null);
    chain.single = chain.maybeSingle;
    chain.then = (resolve: (value: unknown) => unknown) => {
      if (nome === "courses") return Promise.resolve(resultado(CURSO)).then(resolve);
      if (nome === "lessons") return Promise.resolve(resultado([AULA])).then(resolve);
      if (nome === "user_lesson_progress") return Promise.resolve(resultado([])).then(resolve);
      return Promise.resolve(resultado([])).then(resolve);
    };
    return chain;
  };

  return {
    leituras: [] as boolean[],
    auth: {
      atual: {
        user: { id: "u1" } as { id: string } | null,
        loading: false as boolean,
      },
    },
    estado,
    espera,
    from: vi.fn((nome: string) => ({
      select: () => criarConsulta(nome),
      insert: async () => ({ error: null }),
      update: () => ({ eq: async () => ({ error: null }) }),
      upsert: async () => ({ error: null }),
      delete: () => ({ eq: async () => ({ error: null }) }),
    })),
  };
});

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: hoisted.from, auth: { signOut: vi.fn(async () => ({ error: null })) } },
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const real = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...real,
    useParams: () => ({ slug: "curso-teste", lessonId: "aula-1" }),
    useNavigate: () => navigateMock,
  };
});

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

vi.mock("framer-motion", () => {
  const descartar = ["initial", "animate", "exit", "whileInView", "viewport", "transition", "whileHover", "whileTap", "variants", "layout", "layoutId", "drag"];
  const criar = (tag: string) => {
    const Componente = ({ children, ...props }: Record<string, unknown>) => {
      const limpo: Record<string, unknown> = {};
      Object.entries(props).forEach(([k, v]) => { if (!descartar.includes(k)) limpo[k] = v; });
      return <div data-motion={tag} {...limpo}>{children as React.ReactNode}</div>;
    };
    return Componente;
  };
  return {
    motion: new Proxy({}, { get: (_t, tag: string) => criar(tag) }),
    AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
    useScroll: () => ({ scrollY: { get: () => 0, set: () => {}, on: () => () => {}, off: () => {} }, scrollYProgress: { get: () => 0, on: () => () => {} } }),
    useMotionValue: (v: number) => ({ get: () => v, set: () => {}, on: () => () => {} }),
    useTransform: () => ({ get: () => 0, set: () => {}, on: () => () => {} }),
    useSpring: () => ({ get: () => 0, set: () => {}, on: () => () => {} }),
    useMotionValueEvent: () => {},
    useInView: () => true,
    useAnimation: () => ({ start: () => Promise.resolve(), stop: () => {}, set: () => {} }),
  };
});

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => { hoisted.leituras.push(hoisted.auth.atual.loading); return hoisted.auth.atual; },
}));
vi.mock("@/hooks/useConfetti", () => ({ useConfetti: () => ({ fireLessonComplete: vi.fn(), fireCourseComplete: vi.fn() }) }));
vi.mock("@/hooks/useUserXP", () => ({ useUserXP: () => ({ addXP: vi.fn(), refetch: vi.fn(), xp: 0, level: 1 }) }));
vi.mock("@/hooks/useAchievements", () => ({
  useAchievements: () => ({ checkAchievements: vi.fn(), newAchievements: [], dismissAchievement: vi.fn() }),
}));
vi.mock("@/hooks/useStreaks", () => ({ useStreaks: () => ({ updateStreak: vi.fn(), hasStudiedToday: true, streak: 0 }) }));
vi.mock("@/hooks/useCertificates", () => ({ useCertificates: () => ({ generateCertificate: vi.fn() }) }));
vi.mock("@/hooks/useUserPreferences", () => ({
  useUserPreferences: () => ({ preferences: {}, updatePreference: vi.fn() }),
}));
vi.mock("@/hooks/usePomodoro", () => ({
  usePomodoro: () => ({ state: { running: false }, startWork: vi.fn(), pause: vi.fn(), reset: vi.fn() }),
}));
vi.mock("@/hooks/usePlatformSettings", () => ({
  usePlatformSettings: () => ({ settings: { enableXP: true, enableCertificates: true } }),
}));
vi.mock("@/hooks/useVideoOffline", () => ({
  useVideoOffline: () => ({ salvo: false, baixando: false, progresso: 0, baixar: vi.fn(), remover: vi.fn(), suportado: false, videos: [], totalFormatado: "0 B", cancelar: vi.fn(), limparTudo: vi.fn() }),
}));
vi.mock("@/hooks/useSwipeHorizontal", () => ({ useSwipeHorizontal: () => ({ handlers: {} }) }));
vi.mock("@/hooks/useT", () => ({ useT: () => (k: string) => k }));

import LessonPlayer from "@/pages/LessonPlayer";

const renderTela = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <TooltipProvider>
        <MemoryRouter initialEntries={["/curso/curso-teste/aula/aula-1"]}>
          <Routes>
            <Route path="/curso/:slug/aula/:lessonId" element={<LessonPlayer />} />
          </Routes>
        </MemoryRouter>
      </TooltipProvider>
    </QueryClientProvider>,
  );
};

describe("LessonPlayer — montagem da tela de aula", () => {
  beforeEach(() => {
    hoisted.from.mockClear();
    navigateMock.mockClear();
  });

  it("monta em carregamento sem lancar erro de ordem de ganchos", () => {
    renderTela();
    expect(document.body).toBeTruthy();
    expect(hoisted.from).toHaveBeenCalled();
  });

  it("monta com curso e aula carregados e mostra a aula", async () => {
    renderTela();
    const titulos = await screen.findAllByText(/Aula Um de Teste|Curso de Teste/i, undefined, { timeout: 5000 });
    expect(titulos.length).toBeGreaterThan(0);
  });

  it("nao redireciona para /auth com usuario logado", async () => {
    renderTela();
    await screen.findAllByText(/Aula Um de Teste|Curso de Teste/i, undefined, { timeout: 5000 });
    const destinos = navigateMock.mock.calls.map((c) => String(c[0]));
    expect(destinos).not.toContain("/auth");
  });
    it("nao quebra a ordem dos ganchos quando o usuario chega depois do primeiro render", async () => {
      hoisted.auth.atual = { user: null, loading: true };
      const erros: string[] = [];
      const spy = vi.spyOn(console, "error").mockImplementation((...a) => {
        erros.push(a.map((x) => String(x)).join(" "));
      });
      try {
        const client = new QueryClient({
          defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
        });
        const tela = () => (
          <QueryClientProvider client={client}>
            <TooltipProvider>
              <MemoryRouter initialEntries={["/curso/curso-teste/aula/aula-1"]}>
                <Routes>
                  <Route path="/curso/:slug/aula/:lessonId" element={<LessonPlayer />} />
                </Routes>
              </MemoryRouter>
            </TooltipProvider>
          </QueryClientProvider>
        );
        const { rerender } = render(tela());
        await screen.findByText(/Carregando aula/i, undefined, { timeout: 5000 });
        await act(async () => {
          hoisted.auth.atual = { user: { id: "u1" }, loading: false };
          rerender(tela());
        });
        await waitFor(() => {
          expect(screen.queryByText(/Carregando aula/i)).toBeNull();
        }, { timeout: 5000 });
        await screen.findAllByText(/Aula Um de Teste|Curso de Teste/i, undefined, { timeout: 5000 });
        expect(erros.join("\n")).not.toMatch(/Rendered more hooks/i);
      } finally {
        console.warn("DIAG leituras:", JSON.stringify(hoisted.leituras), "from:", JSON.stringify(hoisted.from.mock.calls.map((c: unknown[]) => c[0])), "erros:", erros.join(" | "));
        spy.mockRestore();
        hoisted.auth.atual = { user: { id: "u1" }, loading: false };
      }
    }, 15000);
  });
});
