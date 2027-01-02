#!/usr/bin/env node
/**
 * Barreira contra arquivo sem importador (E077 / AT-12-C2).
 *
 * `inventario/ia/grafo.json` lista os órfãos: arquivos de código que nenhum outro
 * arquivo importa e que não são ponto de entrada. Recurso "pronto e desligado"
 * se acumula em silêncio quando ninguém reprova a PR que o deixa órfão.
 *
 * Lê `grafo.orfaos`, ignora `src/components/ui/` (primitivos do kit, cobertos por
 * E076) e `supabase/functions/` (fora do escopo), e reprova qualquer órfão que
 * não esteja em `scripts/ci/orfaos-excecoes.txt` com um motivo.
 *
 * node --test scripts/ci/orfaos.unit.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..', '..');
const GRAFO = path.join(RAIZ, 'inventario', 'ia', 'grafo.json');
const EXCECOES = path.join(RAIZ, 'scripts', 'ci', 'orfaos-excecoes.txt');

const FORA_DO_ESCOPO = ['src/components/ui/', 'supabase/functions/'];

function foraDoEscopo(p) {
  return FORA_DO_ESCOPO.some((prefixo) => p.startsWith(prefixo));
}

/** Lê as exceções versionadas: `caminho | motivo`; ignora vazias e `#`. */
function lerExcecoes(texto) {
  const itens = [];
  for (const [i, bruta] of texto.split(/\r?\n/).entries()) {
    const linha = bruta.trim();
    if (!linha || linha.startsWith('#')) continue;
    const sep = linha.indexOf('|');
    itens.push({
      numero: i + 1,
      caminho: sep === -1 ? linha : linha.slice(0, sep).trim(),
      motivo: sep === -1 ? '' : linha.slice(sep + 1).trim(),
    });
  }
  return itens;
}

function orfaosForaDasExcecoes(orfaos, excecoes) {
  const aceitos = new Set(excecoes.map((e) => e.caminho));
  return orfaos.filter((p) => !foraDoEscopo(p) && !aceitos.has(p));
}

test('repo real: nenhum arquivo órfão fora das exceções registradas', () => {
  const grafo = JSON.parse(fs.readFileSync(GRAFO, 'utf8'));
  const orfaos = Array.isArray(grafo.orfaos) ? grafo.orfaos : [];
  const excecoes = lerExcecoes(fs.readFileSync(EXCECOES, 'utf8'));
  const sobrando = orfaosForaDasExcecoes(orfaos, excecoes);
  assert.equal(
    sobrando.length,
    0,
    sobrando
      .map(
        (p) =>
          `arquivo sem importador: ${p} — importe onde deve ser usado, remova de vez (com decisão registrada) ou inclua em scripts/ci/orfaos-excecoes.txt com motivo`,
      )
      .join('\n'),
  );
});

test('exceções versionadas: toda linha tem caminho e motivo', () => {
  const excecoes = lerExcecoes(fs.readFileSync(EXCECOES, 'utf8'));
  assert.ok(excecoes.length > 0, 'orfaos-excecoes.txt não pode ficar vazio: configurações da raiz são órfãos esperados');
  for (const e of excecoes) {
    assert.ok(e.caminho.length > 0, `linha ${e.numero}: caminho vazio`);
    assert.ok(e.motivo.length > 0, `linha ${e.numero} (${e.caminho}): exceção sem motivo`);
  }
  const caminhos = excecoes.map((e) => e.caminho);
  assert.equal(new Set(caminhos).size, caminhos.length, 'caminho repetido em orfaos-excecoes.txt');
});

test('exceções versionadas: cobrem as configurações da raiz', () => {
  const aceitos = new Set(lerExcecoes(fs.readFileSync(EXCECOES, 'utf8')).map((e) => e.caminho));
  for (const config of ['eslint.config.js', 'postcss.config.js', 'tailwind.config.ts', 'vite.config.ts', 'vitest.config.ts']) {
    assert.equal(aceitos.has(config), true, `${config} deve constar em scripts/ci/orfaos-excecoes.txt com motivo`);
  }
});

test('parser: fixture sintética acusa órfão fora das exceções e respeita escopo', () => {
  const texto = `# comentario\n\nconfig.ts | configuracao da raiz\n`;
  const excecoes = lerExcecoes(texto);
  assert.deepEqual(excecoes.map((e) => e.caminho), ['config.ts']);
  const orfaos = [
    'config.ts',
    'src/components/ui/accordion.tsx',
    'supabase/functions/send-push/index.ts',
    'src/components/Esquecido.tsx',
    'src/hooks/useNinguem.ts',
  ];
  assert.deepEqual(orfaosForaDasExcecoes(orfaos, excecoes), ['src/components/Esquecido.tsx', 'src/hooks/useNinguem.ts']);
});
