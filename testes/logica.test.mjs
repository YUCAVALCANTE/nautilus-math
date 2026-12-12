// Regras puras de Nautilus.math. Uso: node --test testes/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/jogo/logica.js';

test('lerNumero entende vírgula, ponto, fração, raiz e sinal', () => {
  assert.equal(M.lerNumero('4,47'), 4.47);
  assert.equal(M.lerNumero('4.47'), 4.47);
  assert.equal(M.lerNumero('3/4'), 0.75);
  assert.equal(M.lerNumero('−2'), -2);
  assert.ok(Math.abs(M.lerNumero('√20') - Math.sqrt(20)) < 1e-12);
  assert.ok(Math.abs(M.lerNumero('2√5') - Math.sqrt(20)) < 1e-12);
  assert.ok(Math.abs(M.lerNumero('raiz 5') - Math.sqrt(5)) < 1e-12);
  assert.ok(Math.abs(M.lerNumero('sqrt(17)') - Math.sqrt(17)) < 1e-12);
  assert.equal(M.lerNumero('abc'), null);
  assert.equal(M.lerNumero(''), null);
  assert.equal(M.lerNumero('1/0'), null);
});

test('raizExata simplifica', () => {
  assert.equal(M.raizExata(25), '5');
  assert.equal(M.raizExata(20), '2√5');
  assert.equal(M.raizExata(13), '√13');
  assert.equal(M.raizExata(72), '6√2');
});

test('regiões de expressões de conjuntos', () => {
  const r = e => M.regioesDe(e).sort().join(',');
  assert.equal(r('A'), 'a,ab');
  assert.equal(r('A∪B'), 'a,ab,b');
  assert.equal(r('A∩B'), 'ab');
  assert.equal(r('A∖B'), 'a');
  assert.equal(r('(A∪B)ᶜ'), 'fora');
  assert.equal(r('AΔB'), 'a,b');
  // Leis de De Morgan valem região por região
  assert.ok(M.mesmasRegioes(M.regioesDe('(A∪B)ᶜ'), M.regioesDe('Aᶜ∩Bᶜ')));
  assert.ok(M.mesmasRegioes(M.regioesDe('(A∩B)ᶜ'), M.regioesDe('Aᶜ∪Bᶜ')));
  assert.ok(M.mesmasRegioes(M.regioesDe('A∩Bᶜ'), M.regioesDe('A∖B')));
  assert.throws(() => M.regioesDe('A∪'));
  assert.throws(() => M.regioesDe('(A'));
});

test('inclusão e exclusão', () => {
  assert.equal(M.uniao(5, 5, 3), 7);
  assert.equal(M.uniao(25, 18, 9), 34);
  assert.deepEqual(M.contarRegioes([{ a: true, b: true }, { a: true, b: false }, { a: false, b: false }]), { a: 1, ab: 1, b: 0, fora: 1 });
});

test('vetores: norma, distância, produto escalar e cosseno', () => {
  assert.equal(M.norma([3, 4]), 5);
  assert.equal(M.escalar([4, 1], [8, 2]), 34);
  assert.ok(Math.abs(M.distancia([4, 1], [3, 3]) - Math.sqrt(5)) < 1e-12);
  assert.ok(Math.abs(M.cosseno([4, 1], [8, 2]) - 1) < 1e-12);
  assert.equal(M.cosseno([4, 1], [0, 0]), null, 'cosseno com o vetor nulo é indefinido');
});

test('condições de vetores aceitam qualquer solução válida', () => {
  const C = M.CONDICOES;
  assert.ok(C.soma_alvo({ fixos: [[-2, 3]], livres: [[5, 0], [0, -4]], alvo: [3, -1] }));
  assert.ok(C.soma_alvo({ fixos: [[-2, 3]], livres: [[1, 1], [4, -5]], alvo: [3, -1] }));
  assert.ok(!C.soma_alvo({ fixos: [[-2, 3]], livres: [[1, 1], [4, -4]], alvo: [3, -1] }));
  assert.ok(C.mesma_direcao_longe({ fixos: [[2, 1]], livres: [[4, 2]], valor: 2 }));
  assert.ok(!C.mesma_direcao_longe({ fixos: [[2, 1]], livres: [[2, 1]], valor: 2 }), 'o próprio s está a distância 0');
  assert.ok(!C.mesma_direcao_longe({ fixos: [[2, 1]], livres: [[-4, -2]], valor: 2 }), 'sentido oposto tem cosseno −1');
  assert.ok(C.ortogonal({ fixos: [[2, 1]], livres: [[-1, 2]] }));
  assert.ok(!C.ortogonal({ fixos: [[2, 1]], livres: [[0, 0]] }), 'o vetor nulo não vale');
});

test('matrizes: aplicar, compor, sequência e determinante', () => {
  const { R, E, S, F, D } = M.TRANSFORMACOES;
  assert.deepEqual(M.aplicar(R, [1, 0]), [0, 1]);
  assert.deepEqual(M.sequencia([R, E]), M.compor(E, R));
  assert.deepEqual(M.sequencia([R, E]), [[0, -2], [1, 0]]);
  assert.ok(!M.iguaisM(M.compor(E, R), M.compor(R, E)), 'R e E não comutam');
  assert.ok(M.iguaisM(M.compor(E, D), M.compor(D, E)), 'diagonais comutam');
  assert.deepEqual(M.sequencia([F, S]), [[-1, 1], [0, 1]]);
  assert.equal(M.det(S), 1);
  assert.equal(M.det([[1, 0], [0, -1]]), -1);
  const A = [[1, 2], [0, 1]], B = [[0, -1], [1, 0]];
  assert.equal(M.compor(A, B)[0][0], 2);
  assert.equal(M.compor(B, A)[0][0], 0);
});

test('nível e XP', () => {
  assert.equal(M.nivel({ concluida: true, etapas: { 0: {}, 1: {} }, transf: {} }, 2), 3);
  assert.equal(M.nivel({ concluida: true, etapas: { 0: {}, 1: { demo: true } }, transf: {} }, 2), 1);
  assert.equal(M.nivel({ concluida: true, etapas: { 0: {}, 1: {} }, transf: { demo: true } }, 2), 2);
  assert.equal(M.xp({ etapas: { 0: {}, 1: {} }, transf: {} }), 40);
});
