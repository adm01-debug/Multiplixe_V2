import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";
import { useStreaks } from "@/hooks/useStreaks";
import { useUserXP } from "@/hooks/useUserXP";
import { useUserPreferences } from "@/hooks/useUserPreferences";

type Pendente = {
  resolve: (v: { data: unknown; error: unknown }) => void;
  reject: (e: unknown) => void;
};

const estado = vi.hoisted(() => ({
  pendentes: [] as Pendente[],
  auth: { user: { id: "user-1", email: "ana@promobrindes.com.br" } as { id: string; email: string } | null },
  chamadas: [] as string[],
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: estado.auth.user, session: estado.auth.user ? { user: estado.auth.user } : null }),
  useOptionalAuth: () => ({ user: estado.auth.user }),
}));

vi.mock("@/integrations/supabase/client", () => {
  const builder = (tabela: string) => {
    const b: Record<string, unknown> = {};
    const encadeia = ["select", "eq", "insert", "update", "delete", "order", "limit"];
    for (const m of encadeia) b[m] = () => b;
    b.maybeSingle = () => {
      estado.chamadas.push(`${tabela}.maybeSingle`);
      return new Promise((resolve, reject) => estado.pendentes.push({ resolve, reject }));
    };
    b.single = () => {
      estado.chamadas.push(`${tabela}.single`);
      return new Promise((resolve, reject) => estado.pendentes.push({ resolve, reject }));
    };
    b.then = (resolve: (v: unknown) => void, reject?: (e: unknown) => void) =>
      Promise.resolve({ data: null, error: null }).then(resolve, reject);
    return b;
  };
  return {
    supabase: {
      from: (tabela: string) => builder(tabela),
      rpc: () => Promise.resolve({ data: null, error: null }),
    },
  };
});

function SondaStreaks() {
  useStreaks();
  return null;
}
function SondaXP() {
  useUserXP();
  return null;
}
function SondaPrefs() {
  useUserPreferences();
  return null;
}

async function drenar() {
  for (let i = 0; i < 5; i++) {
    await act(async () => {
      await Promise.resolve();
    });
  }
}

describe("hooks: não atualizam estado após a desmontagem", () => {
  let erroConsole: ReturnType<typeof vi.spyOn>;
  const rejeicoes: unknown[] = [];
  const aoRejeitar = (motivo: unknown) => {
    rejeicoes.push(motivo);
  };

  beforeEach(() => {
    estado.pendentes = [];
    estado.chamadas = [];
    estado.auth.user = { id: "user-1", email: "ana@promobrindes.com.br" };
    localStorage.clear();
    erroConsole = vi.spyOn(console, "error").mockImplementation(() => {});
    rejeicoes.length = 0;
    process.on("unhandledRejection", aoRejeitar);
  });

  afterEach(() => {
    process.off("unhandledRejection", aoRejeitar);
    erroConsole.mockRestore();
  });

  it("useStreaks ignora a resposta que chega depois do unmount", async () => {
    const { unmount } = render(<SondaStreaks />);
    expect(estado.chamadas).toContain("user_streaks.maybeSingle");
    unmount();
    const pend = [...estado.pendentes];
    estado.pendentes = [];
    await act(async () => {
      for (const p of pend) p.resolve({ data: { id: "s1", current_streak: 3, longest_streak: 5 }, error: null });
      await new Promise((r) => setTimeout(r, 0));
    });
    await drenar();
    expect(erroConsole).not.toHaveBeenCalled();
    expect(rejeicoes).toEqual([]);
  });

  it("useStreaks ignora o erro que chega depois do unmount", async () => {
    const { unmount } = render(<SondaStreaks />);
    unmount();
    const pend = [...estado.pendentes];
    estado.pendentes = [];
    await act(async () => {
      for (const p of pend) p.reject(new Error("rede caiu"));
      await new Promise((r) => setTimeout(r, 0));
    });
    await drenar();
    expect(erroConsole).not.toHaveBeenCalled();
    expect(rejeicoes).toEqual([]);
  });

  it("useUserXP ignora a resposta que chega depois do unmount", async () => {
    const { unmount } = render(<SondaXP />);
    expect(estado.chamadas).toContain("user_xp.maybeSingle");
    unmount();
    const pend = [...estado.pendentes];
    estado.pendentes = [];
    await act(async () => {
      for (const p of pend) p.resolve({ data: null, error: null });
      await new Promise((r) => setTimeout(r, 0));
    });
    await drenar();
    expect(erroConsole).not.toHaveBeenCalled();
    expect(rejeicoes).toEqual([]);
  });

  it("useUserXP ignora o erro que chega depois do unmount", async () => {
    const { unmount } = render(<SondaXP />);
    unmount();
    const pend = [...estado.pendentes];
    estado.pendentes = [];
    await act(async () => {
      for (const p of pend) p.reject(new Error("rede caiu"));
      await new Promise((r) => setTimeout(r, 0));
    });
    await drenar();
    expect(erroConsole).not.toHaveBeenCalled();
    expect(rejeicoes).toEqual([]);
  });

  it("useUserPreferences ignora a resposta que chega depois do unmount", async () => {
    const { unmount } = render(<SondaPrefs />);
    expect(estado.chamadas).toContain("profiles.single");
    unmount();
    const pend = [...estado.pendentes];
    estado.pendentes = [];
    await act(async () => {
      for (const p of pend) p.resolve({ data: { id: "p1", preferences: {} }, error: null });
      await new Promise((r) => setTimeout(r, 0));
    });
    await drenar();
    expect(erroConsole).not.toHaveBeenCalled();
    expect(rejeicoes).toEqual([]);
  });

  it("useUserPreferences ignora o erro que chega depois do unmount", async () => {
    const { unmount } = render(<SondaPrefs />);
    unmount();
    const pend = [...estado.pendentes];
    estado.pendentes = [];
    await act(async () => {
      for (const p of pend) p.reject(new Error("rede caiu"));
      await new Promise((r) => setTimeout(r, 0));
    });
    await drenar();
    expect(erroConsole).not.toHaveBeenCalled();
    expect(rejeicoes).toEqual([]);
  });
});
