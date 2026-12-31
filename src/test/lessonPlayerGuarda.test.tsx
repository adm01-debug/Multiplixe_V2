import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Regressao do bug introduzido em 66c9dfd (PR #151): useConfirmExit passou a ser
// chamado depois dos retornos antecipados, violando a ordem dos hooks e derrubando
// a tela de aula com "Rendered more hooks than during the previous render".
const arquivo = resolve(__dirname, "../pages/LessonPlayer.tsx");

function posicao(fonte: string, trecho: string): number {
  const i = fonte.indexOf(trecho);
  if (i < 0) throw new Error(`Trecho nao encontrado em LessonPlayer.tsx: ${trecho}`);
  return i;
}

describe("LessonPlayer - ordem dos hooks", () => {
  const fonte = readFileSync(arquivo, "utf8");

  it("chama useConfirmExit antes do retorno de carregamento", () => {
    const hook = posicao(fonte, "useConfirmExit(");
    const retorno = posicao(fonte, "if (authLoading || loading) return");
    expect(hook).toBeLessThan(retorno);
  });

  it("chama useConfirmExit antes do retorno antecipado de dados ausentes", () => {
    const hook = posicao(fonte, "useConfirmExit(");
    const retorno = posicao(fonte, "if (!user || !course || !currentLesson) return null");
    expect(hook).toBeLessThan(retorno);
  });

  it("mantem a guarda de saida habilitada pela conclusao da aula", () => {
    expect(fonte).toContain("aulaConcluida");
    expect(fonte).toContain("enabled: videoSeconds > 0 && !aulaConcluida");
  });
});