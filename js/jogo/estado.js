// Nautilus.math: progresso e ajustes no localStorage, com versão. Junta o progresso local com o da conta.
const CHAVE = 'nautilus-math:v1';
const VERSAO = 1;

const novo = () => ({
  v: VERSAO,
  ajustes: { idioma: null, textoMaior: false, contraste: false, animacoes: null, metricas: true },
  missoes: {}, licoes: {}, dias: [], meta: { porSemana: 0 }, revisao: {}, revisoes: [], antesVisto: false, liberadas: [], diagnostico: false, projeto: null, avancado: {},
});

let E = novo(), disponivel = true, aoSalvar = () => {};
export function quandoSalvar(fn) { aoSalvar = fn; }

export function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const j = JSON.parse(bruto);
      if (j && j.v === VERSAO) E = { ...novo(), ...j, ajustes: { ...novo().ajustes, ...j.ajustes } };
    }
  } catch { disponivel = false; }
  return E;
}

export function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { disponivel = false; }
  aoSalvar();
}
export const armazenamentoOk = () => disponivel;
export const estado = () => E;

// Dia local (número de dias desde 1970 no fuso da pessoa)
export const hoje = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

// Só o que vai para a nuvem (ajustes ficam no aparelho)
export function progresso() {
  const { missoes, licoes, dias, meta, revisao, revisoes, antesVisto, liberadas, diagnostico, projeto, avancado } = E;
  return { v: VERSAO, missoes, licoes, dias, meta, revisao, revisoes, antesVisto, liberadas, diagnostico, projeto, avancado: avancado || {} };
}

// Junta o progresso da conta com o deste aparelho sem perder nada dos dois lados.
export function juntarProgresso(nuvem) {
  if (!nuvem || nuvem.v !== VERSAO) return;
  for (const [id, m] of Object.entries(nuvem.missoes || {})) {
    const l = E.missoes[id];
    if (!l) { E.missoes[id] = m; continue; }
    l.etapas = { ...m.etapas, ...l.etapas };
    l.transf = l.transf || m.transf || null;
    l.concluida = l.concluida || m.concluida;
    l.concluidaEm = Math.min(l.concluidaEm || Infinity, m.concluidaEm || Infinity);
    if (!isFinite(l.concluidaEm)) delete l.concluidaEm;
    l.previsoes = { ...m.previsoes, ...l.previsoes };
    l.erros = [...(m.erros || []), ...(l.erros || [])].slice(-10);
    l.passo = Math.max(l.passo || 0, m.passo || 0);
  }
  E.licoes = { ...nuvem.licoes, ...E.licoes };
  E.dias = [...new Set([...(nuvem.dias || []), ...E.dias])].sort((a, b) => a - b).slice(-400);
  if (!E.meta?.porSemana && nuvem.meta?.porSemana) E.meta = nuvem.meta;
  for (const [id, r] of Object.entries(nuvem.revisao || {})) {
    const l = E.revisao[id];
    if (!l || r.t > l.t) E.revisao[id] = r;
  }
  E.revisoes = [...new Set([...(nuvem.revisoes || []), ...(E.revisoes || [])])].sort((a, b) => a - b).slice(-400);
  E.antesVisto = E.antesVisto || nuvem.antesVisto;
  E.liberadas = [...new Set([...(nuvem.liberadas || []), ...(E.liberadas || [])])];
  E.diagnostico = E.diagnostico || !!nuvem.diagnostico;
  // projeto final: fica o que já foi concluído; se nenhum foi, o deste aparelho (ou o da conta, se aqui não há)
  if (nuvem.projeto && (!E.projeto || (!E.projeto.concluidoEm && nuvem.projeto.concluidoEm))) E.projeto = nuvem.projeto;
  E.avancado = juntarAvancado(E.avancado, nuvem.avancado);
  salvar();
}

export function limparProgresso() { const aj = E.ajustes; E = novo(); E.ajustes = aj; salvar(); }

export function missao(id) {
  return E.missoes[id] || (E.missoes[id] = { etapas: {}, transf: null, concluida: false, passo: 0, previsoes: {}, erros: [] });
}

export function registrarAtividade() {
  const d = hoje();
  if (E.dias[E.dias.length - 1] !== d) E.dias.push(d);
}

// Registra uma etapa resolvida. A primeira resolução vale; jogar de novo só melhora (tira a marca de exemplo).
export function registrarEtapa(id, indice, { pista = 0, demo = false, transf = false } = {}) {
  const m = missao(id);
  const novoReg = { pista, demo, em: Date.now() };
  if (transf) m.transf = !m.transf || (m.transf.demo && !demo) ? novoReg : m.transf;
  else { const a = m.etapas[indice]; m.etapas[indice] = !a || (a.demo && !demo) ? novoReg : a; }
  registrarAtividade();
  salvar();
}

export function registrarPrevisao(id, indice, n) { missao(id).previsoes[indice] = n; salvar(); }
export function registrarErro(id, texto) {
  const m = missao(id);
  m.erros = [...(m.erros || []), String(texto).slice(0, 200)].slice(-10);
  salvar();
}
export function salvarPasso(id, passo) { missao(id).passo = passo; E.ultima = id; salvar(); }
export function concluirMissao(id) {
  const m = missao(id);
  if (!m.concluida) { m.concluida = true; m.concluidaEm = Date.now(); }
  m.passo = 0;
  salvar();
}
export function marcarLicao(id) { E.licoes[id] = true; salvar(); }
// Missões em ordem, como no Coral e no Silk: cada uma libera a próxima.
// Também abre o que já tem progresso (ninguém perde acesso) e o que o teste "Já sei um pouco" liberou.
export function liberada(C, id) {
  const i = C.ordem.indexOf(id);
  if (i <= 0) return true;
  return !!(E.missoes[C.ordem[i - 1]]?.concluida || E.missoes[id] || E.licoes[id] || (E.liberadas || []).includes(id));
}
export function liberar(ids) { E.liberadas = [...new Set([...(E.liberadas || []), ...ids])]; salvar(); }
export function marcarDiagnostico() { E.diagnostico = true; salvar(); }
export function marcarAntes() { E.antesVisto = true; salvar(); }
export function ajustar(chave, valor) { E.ajustes[chave] = valor; salvar(); }

// ---------- revisão espaçada e meta semanal ----------
// Caixas de Leitner: acertar de primeira empurra a pergunta para a próxima caixa; errar volta para a primeira.
export function responderRevisao(item, acertou) {
  const r = E.revisao[item];
  const b = acertou ? Math.min((r?.b ?? 0) + 1, 5) : 0;
  E.revisao[item] = { b, t: hoje() };
  salvar();
}
export function concluirRevisao() {
  const d = hoje();
  if (!E.revisoes) E.revisoes = [];
  if (!E.revisoes.includes(d)) E.revisoes.push(d);
  registrarAtividade();
  salvar();
}
export function definirMeta(n) { E.meta = { ...(E.meta || {}), porSemana: n }; salvar(); }
// Dias com atividade na semana atual (de segunda a domingo). O dia 0 (1/1/1970) foi uma quinta-feira.
export function inicioDaSemana(d = hoje()) { return d - ((d + 3) % 7); }
export function diasNaSemana(d = hoje()) {
  const ini = inicioDaSemana(d);
  return E.dias.filter(x => x >= ini && x <= d).length;
}

// ---------- projeto final ----------
export function escolherProjeto(id) {
  if (E.projeto?.problema === id) return;
  E.projeto = { problema: id, relatorio: E.projeto?.relatorio || {}, concluidoEm: null };
  salvar();
}
export function salvarRelatorio(campo, texto) {
  if (!E.projeto) return;
  E.projeto.relatorio = { ...E.projeto.relatorio, [campo]: String(texto).slice(0, 1200) };
  salvar();
}
export function concluirProjeto() {
  if (!E.projeto) return;
  if (!E.projeto.concluidoEm) E.projeto.concluidoEm = Date.now();
  registrarAtividade();
  salvar();
}

// ---------- nível avançado ----------
// Fica numa chave só dele: não entra em XP, selos, revisão, projeto nem certificado.
// { [missao]: { s: semente dos sorteios, passo, ex: { [exercicio]: { em, d: dicas abertas } }, rod: { [exercicio]: n }, resp: { [exercicio]: rascunho }, concluidaEm } }
export function juntarAvancado(aqui, nuvem) {
  const out = { ...(aqui || {}) };
  for (const [id, n] of Object.entries(nuvem || {})) {
    const l = out[id];
    if (!l) { out[id] = n; continue; }
    // os dados sorteados e os rascunhos andam juntos: ficam os de quem resolveu mais (no empate, os deste aparelho)
    const feitos = m => Object.keys(m?.ex || {}).length, base = feitos(n) > feitos(l) ? n : l;
    const em = [l.concluidaEm, n.concluidaEm].filter(Boolean);
    out[id] = { ...base, passo: Math.max(l.passo || 0, n.passo || 0), ex: { ...n.ex, ...l.ex } };
    if (em.length) out[id].concluidaEm = Math.min(...em);
  }
  return out;
}
export function avancado(id) {
  const A = E.avancado || (E.avancado = {});
  return A[id] || (A[id] = { s: Math.floor(Math.random() * 2 ** 31).toString(36), passo: 0, ex: {}, rod: {}, resp: {} });
}
export function resolverAvancado(id, ex, dicas, total) {
  const m = avancado(id);
  if (!m.ex[ex]) m.ex[ex] = { em: Date.now(), d: dicas };
  if (!m.concluidaEm && Object.keys(m.ex).length >= total) m.concluidaEm = Date.now();
  registrarAtividade();
  salvar();
}
