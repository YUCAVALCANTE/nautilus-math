// Exporta exercícios sorteados do nível avançado, com o gabarito já em números, para testes/avancado_confere.py refazer por
// outro caminho. Uso: node testes/avancado-amostras.mjs [sorteios] > amostras.json
import * as K from '../js/jogo/avancado/conferir.js';
import { avaliar, sorteador } from '../js/jogo/avancado/algebra.js';
import { ORDEM } from '../conteudo/avancado/indice.js';

const N = Number(process.argv[2] || 20), out = [];
const num = v => (v === Infinity ? 'inf' : v === -Infinity ? '-inf' : v);
for (const id of ORDEM) {
  const m = (await import(`../conteudo/avancado/${id}.js`)).default;
  for (const ex of m.exercicios) for (let s = 0; s < N; s++) {
    const p = K.sortear(ex, `py${s}`), r = K.respostaCerta(ex, p), certo = {}, r2 = sorteador(`${id}${ex.id}${s}`);
    if (ex.tipo === 'relatorio') continue;
    for (const c of K.camposDe(ex, p)) {
      const { v, arv } = K.lerCampo(c, r[c.id]);
      if (c.t === 'regua') continue;
      if (c.t === 'expr') certo[c.id] = { em: Array.from({ length: 6 }, () => { const env = Object.fromEntries(c.vars.map(x => { const [a, b] = c.dominio?.[x] || [1, 4]; return [x, c.inteiro ? r2.int(Math.ceil(a), Math.floor(b)) : a + r2.f() * (b - a)]; })); return [env, avaliar(arv, env)]; }) };
      else if (c.t === 'int') certo[c.id] = v.map(q => [num(q.a), num(q.b), q.fa, q.fb]);
      else certo[c.id] = v;
    }
    out.push({ ex: `${id}.${ex.id}`, p, certo, pedido: ex.pedido(p).pt });
  }
}
console.log(JSON.stringify(out));
