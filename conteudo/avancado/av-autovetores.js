import { B, mat, col, par, aplica, det2, r as red } from './_base.js';

// matriz com autovalores l, m e autovetores u, v (inteiros, det(u, v) = ±1 para não sobrar fração)
const monta = (l, m, u, v) => { const d = u[0] * v[1] - v[0] * u[1]; return [[(l * u[0] * v[1] - m * v[0] * u[1]) / d, (m - l) * u[0] * v[0] / d], [(l - m) * u[1] * v[1] / d, (m * u[0] * v[1] - l * v[0] * u[1]) / d]]; };
const PARES = [[[1, 1], [1, 2]], [[1, 2], [1, 3]], [[2, 1], [1, 1]], [[3, 1], [2, 1]], [[1, -1], [2, -1]], [[1, 1], [0, 1]], [[1, 0], [1, 1]], [[1, -1], [-1, 2]], [[3, 2], [1, 1]]];
const alinha = (v, u, U) => (v[0] || v[1]) && Math.abs(v[0] * u[1] - v[1] * u[0]) <= .009 * Math.hypot(...v) * Math.hypot(...u); // meio grau: (0,45; 0,89) é (1; 2) arredondado

export default {
  id: 'av-autovetores', estrato: 'estrutura', mundo: 5, quem: 'axiom', minutos: 50,
  titulo: B('Direções que não giram', 'Directions that do not turn'),
  resumo: B('Achar autovetores no plano e na conta, prever o futuro de um sistema e projetar uma matriz.', 'Finding eigenvectors on the plane and by calculation, predicting a system’s future and designing a matrix.'),
  caso: [
    B('Todo ano, uma parte das tartarugas da praia do norte muda para a do sul, e outra parte faz o caminho contrário. A equipe quer saber como ficará a divisão daqui a trinta anos. Multiplicar a matriz trinta vezes funciona, mas não explica nada.', 'Every year, some turtles from the northern beach move to the southern one, and some make the opposite trip. The team wants to know how the split will look in thirty years. Multiplying the matrix thirty times works, but explains nothing.'),
    B('Toda matriz dessas tem direções especiais, em que ela só estica. Escrito nelas, o futuro vira duas potências de números comuns, e dá para ver de longe quem vence.', 'Every such matrix has special directions, in which it only stretches. Written in terms of them, the future becomes two powers of ordinary numbers, and you can see from afar which one wins.'),
  ],
  ideia: [
    B('Uma matriz costuma girar e esticar os vetores. Um **autovetor** é um vetor não nulo que não muda de direção: $A v = λ v$. O número $λ$ é o **autovalor**, o quanto ele estica.', 'A matrix usually rotates and stretches vectors. An **eigenvector** is a nonzero vector that keeps its direction: $A v = λ v$. The number $λ$ is the **eigenvalue**, how much it stretches.'),
    B('**De onde sai a equação?** $A v = λ v$ é o mesmo que $(A - λ I) v = 0$. Ou seja, $A - λ I$ esmaga um vetor não nulo, e isso só acontece quando o determinante dela é zero. Para $A = [a, b; c, d]$: $$λ^2 - (a + d) λ + (a d - b c) = 0$$', '**Where does the equation come from?** $A v = λ v$ is the same as $(A - λ I) v = 0$. So $A - λ I$ crushes a nonzero vector, and that only happens when its determinant is zero. For $A = [a, b; c, d]$: $$λ^2 - (a + d) λ + (a d - b c) = 0$$'),
    B('Duas conferências de graça: os autovalores **somam** $a + d$ e **multiplicam** $a d - b c$.', 'Two free checks: the eigenvalues **add** up to $a + d$ and **multiply** to $a d - b c$.'),
    B('**Para que serve?** Se $x = p u + q v$, com $u$ e $v$ autovetores, de fatores $λ$ e $μ$, então $A^n x = p λ^n u + q μ^n v$. Aplicar a matriz mil vezes vira elevar dois números a mil. O de maior módulo domina, desde que $x$ tenha um pouco da direção dele, e o sistema acaba apontando na direção dele.', '**What is it for?** If $x = p u + q v$, with $u$ and $v$ eigenvectors of factors $λ$ and $μ$, then $A^n x = p λ^n u + q μ^n v$. Applying the matrix a thousand times becomes raising two numbers to the thousandth power. The largest in absolute value dominates, as long as $x$ has some of its direction, and the system ends up pointing its way.'),
  ],
  exemplo: {
    titulo: B('Os autovetores de $[4, 1; 2, 3]$', 'The eigenvectors of $[4, 1; 2, 3]$'),
    passos: [
      B('Soma da diagonal: 7. Determinante: $12 - 2 = 10$. A equação é $λ^2 - 7λ + 10 = 0$.', 'Diagonal sum: 7. Determinant: $12 - 2 = 10$. The equation is $λ^2 - 7λ + 10 = 0$.'),
      B('Dois números que somam 7 e multiplicam 10: $λ = 5$ e $λ = 2$.', 'Two numbers that add to 7 and multiply to 10: $λ = 5$ and $λ = 2$.'),
      B('Para $λ = 5$: a primeira linha de $A - 5I$ é $[-1, 1]$, então $-x + y = 0$. Serve $(1, 1)$.', 'For $λ = 5$: the first row of $A - 5I$ is $[-1, 1]$, so $-x + y = 0$. Take $(1, 1)$.'),
      B('Para $λ = 2$: $[2, 1]$, então $2x + y = 0$. Serve $(1, -2)$.', 'For $λ = 2$: $[2, 1]$, so $2x + y = 0$. Take $(1, -2)$.'),
      B('Confiro: $[4, 1; 2, 3] [1; 1] = [5; 5] = 5 [1; 1]$. Qualquer múltiplo de $(1, 1)$ também serviria.', 'I check: $[4, 1; 2, 3] [1; 1] = [5; 5] = 5 [1; 1]$. Any multiple of $(1, 1)$ would work too.'),
    ],
  },
  exercicios: [
    {
      id: 'procurar',
      titulo: B('Procurar no plano', 'Searching the plane'),
      gerar: r => { const [u, v] = r.um(PARES), l = r.um([2, 3, -1]), m = r.um([1, -2, .5]); return { u, v, l, m, A: monta(l, m, u, v).map(x => x.map(y => red(y))) }; },
      vale: p => p.l !== p.m && p.A.flat().every(x => Math.abs(x) < 13),
      pedido: p => B(`Gire o ângulo e veja o vetor $x$ e a imagem $A x$, com $A = ${mat(p.A)}$. Ache uma direção em que os dois ficam na mesma reta. Escreva um vetor dessa direção e por quanto ele é multiplicado.`, `Turn the angle and watch the vector $x$ and its image $A x$, with $A = ${mat(p.A)}$. Find a direction where both lie on the same line. Write a vector in that direction and the number that multiplies it.`),
      figura: (p, v) => { const a = (Number(v.a) || 0) * Math.PI / 180, x = [2 * Math.cos(a), 2 * Math.sin(a)], y = aplica(p.A, x), M = 7, e = Math.min(1, M * .95 / Math.max(Math.abs(y[0]), Math.abs(y[1]), 1e-9)); return { x: [-M, M], y: [-M, M], iguais: true, desc: B(`O vetor x no ângulo ${v.a || 0} graus e a imagem dele pela matriz.`, `The vector x at ${v.a || 0} degrees and its image under the matrix.`), itens: [{ k: 'seg', a: x.map(q => q * 6), b: x.map(q => -q * 6), cor: 'bruma', trac: true }, { k: 'vetor', v: y.map(q => q * e), cor: 'ouro', rot: e < 1 ? B('A x (cortado)', 'A x (cut)') : 'A x' }, { k: 'vetor', v: x, cor: 'mar', rot: 'x' }] }; },
      campos: [{ id: 'a', t: 'regua', min: 0, max: 180, passo: 1, inicio: 90, sufixo: '°', rot: B('Ângulo de $x$', 'Angle of $x$') }, { id: 'v', t: 'vet', n: 2, rot: B('Vetor que não gira', 'Vector that does not turn') }, { id: 'l', t: 'num', rot: B('Fator $λ$', 'Factor $λ$') }],
      livres: ['v', 'l'],
      certo: p => ({ v: p.u, l: p.l }),
      aceita: p => [{ v: p.v.map(x => 3 * x), l: p.m }],
      falha: p => [{ v: [0, 0] }, { v: [p.u[0] + p.v[0], p.u[1] + p.v[1]] }, { l: p.m }],
      conferir: (p, v, U) => {
        if (!v.v[0] && !v.v[1]) return { c: 'v', fb: B('O vetor nulo não tem direção, por isso não conta como autovetor.', 'The zero vector has no direction, so it does not count as an eigenvector.') };
        const w = aplica(p.A, v.v), ig = alinha(v.v, p.u, U) ? p.l : alinha(v.v, p.v, U) ? p.m : null;
        if (ig == null) return { c: 'v', fb: B(`Esse vetor vai para $${par(w.map(q => red(q, 3)))}$, que não é múltiplo dele. Procure coordenadas inteiras pequenas perto do ângulo que você achou.`, `That vector goes to $${par(w.map(q => red(q, 3)))}$, which is not a multiple of it. Look for small integer coordinates near the angle you found.`) };
        if (U.pertoDe(v.l, ig, 1e-6)) return null;
        return { c: 'l', fb: U.pertoDe(v.l, -ig) ? B('O tamanho está certo. Repare se a imagem aponta para o mesmo lado ou para o lado contrário.', 'The size is right. Notice whether the image points the same way or the opposite way.') : B(`A direção está certa: a imagem é $${par(w.map(q => red(q, 3)))}$. Por quanto o seu vetor foi multiplicado?`, `The direction is right: the image is $${par(w.map(q => red(q, 3)))}$. By how much was your vector multiplied?`) };
      },
      dicas: p => [
        B('Gire devagar até a seta dourada cair em cima da linha tracejada, no mesmo sentido ou no oposto.', 'Turn slowly until the golden arrow falls on the dashed line, pointing the same way or the opposite way.'),
        B(`Há duas direções. Uma delas está perto de ${Math.round(((Math.atan2(p.u[1], p.u[0]) * 180 / Math.PI) + 180) % 180)}°. Traduza o ângulo em coordenadas inteiras, como (1, 2).`, `There are two directions. One of them is near ${Math.round(((Math.atan2(p.u[1], p.u[0]) * 180 / Math.PI) + 180) % 180)}°. Turn the angle into integer coordinates, such as (1, 2).`),
        B(`Teste $${par(p.u)}$: multiplique pela matriz e compare com o original.`, `Test $${par(p.u)}$: multiply it by the matrix and compare with the original.`),
      ],
      concluir: p => B(`Os dois autovetores são múltiplos de $${par(p.u)}$ e $${par(p.v)}$, com fatores ${p.l} e ${p.m}. Toda outra direção gira.`, `The two eigenvectors are multiples of $${par(p.u)}$ and $${par(p.v)}$, with factors ${p.l} and ${p.m}. Every other direction turns.`),
    },
    {
      id: 'equacao',
      titulo: B('Da equação aos vetores', 'From the equation to the vectors'),
      gerar: r => { const [u, v] = r.um(PARES), [l, m] = r.distintos(2, -4, 7); return { u, v, l, m, A: monta(l, m, u, v) }; },
      vale: p => p.l && p.m && p.l !== -p.m && p.A.flat().every(x => Math.abs(x) < 20) && p.A[0][1] !== 0 && Math.abs(p.l) !== Math.abs(p.m) && p.l !== p.A[0][0] && p.m !== p.A[0][0],
      pedido: p => B(`Para $A = ${mat(p.A)}$, escreva o polinômio $det(A - λ I)$ usando a letra L no lugar de $λ$. Ache os dois autovalores e um autovetor do **maior** deles, contando o sinal (2 é maior que $-5$).`, `For $A = ${mat(p.A)}$, write the polynomial $det(A - λ I)$ using the letter L for $λ$. Find both eigenvalues and one eigenvector of the **larger** one, sign included (2 is larger than $-5$).`),
      campos: [{ id: 'q', t: 'expr', vars: ['L'], rot: B('Polinômio', 'Polynomial') }, { id: 'l', t: 'conj', rot: B('Autovalores (separe com ;)', 'Eigenvalues (separate with ;)') }, { id: 'v', t: 'vet', n: 2, rot: B('Autovetor do maior', 'Eigenvector of the larger') }],
      livres: ['v'],
      certo: p => ({ q: `L^2-(${p.l + p.m})L+(${p.l * p.m})`, l: [p.l, p.m], v: p.l > p.m ? p.u : p.v }),
      aceita: p => [{ q: `(L-(${p.l}))(L-(${p.m}))` }],
      erros: p => [
        { c: 'q', v: `L^2+(${p.l + p.m})L+(${p.l * p.m})`, fb: B('O sinal do termo do meio está trocado: a soma da diagonal entra subtraindo.', 'The sign of the middle term is flipped: the diagonal sum is subtracted.') },
        { c: 'l', v: [p.A[0][0], p.A[1][1]], fb: B('Ler os autovalores na diagonal só funciona quando um dos cantos de fora é zero. Aqui, resolva a equação.', 'Reading eigenvalues off the diagonal only works when one of the off-diagonal corners is zero. Here, solve the equation.') },
        { c: 'l', v: [-p.l, -p.m], fb: B('São as raízes com o sinal trocado: de $L - 5 = 0$ sai $L = 5$.', 'Those are the roots with flipped signs: from $L - 5 = 0$ you get $L = 5$.') },
      ],
      conferir: (p, v, U) => {
        const g = p.l > p.m ? p.u : p.v, o = p.l > p.m ? p.v : p.u;
        if (!v.v[0] && !v.v[1]) return { c: 'v', fb: B('O vetor nulo não conta: ele cumpre a equação com qualquer $λ$.', 'The zero vector does not count: it satisfies the equation for any $λ$.') };
        return alinha(v.v, g, U) ? null : { c: 'v', fb: alinha(v.v, o, U) ? B('Esse é o autovetor do **menor** autovalor.', 'That is the eigenvector of the **smaller** eigenvalue.') : B(`A imagem dele é $${par(aplica(p.A, v.v).map(q => red(q, 3)))}$, que não é ${Math.max(p.l, p.m)} vezes ele.`, `Its image is $${par(aplica(p.A, v.v).map(q => red(q, 3)))}$, which is not ${Math.max(p.l, p.m)} times it.`) };
      },
      dicas: p => { const M = Math.max(p.l, p.m); return [
        B('Precisa só de dois números da matriz: a soma da diagonal e o determinante.', 'You only need two numbers from the matrix: the diagonal sum and the determinant.'),
        B(`$L^2 - (${p.l + p.m})L + (${det2(p.A)})$. Procure dois números que somem ${p.l + p.m} e multipliquem ${p.l * p.m}.`, `$L^2 - (${p.l + p.m})L + (${det2(p.A)})$. Look for two numbers that add to ${p.l + p.m} and multiply to ${p.l * p.m}.`),
        B(`O maior é ${M}. A primeira linha de $A - ${M < 0 ? `(${M})` : M}I$ dá $(${p.A[0][0] - M})x + (${p.A[0][1]})y = 0$. Ache um par que cumpra isso.`, `The larger is ${M}. The first row of $A - ${M < 0 ? `(${M})` : M}I$ gives $(${p.A[0][0] - M})x + (${p.A[0][1]})y = 0$. Find a pair that satisfies it.`),
      ]; },
      concluir: p => B(`Conferência rápida: ${p.l} e ${p.m} somam ${p.l + p.m}, a soma da diagonal, e multiplicam ${p.l * p.m}, o determinante. Uma matriz de giro não teria autovalor real: ela não poupa direção nenhuma.`, `Quick check: ${p.l} and ${p.m} add to ${p.l + p.m}, the diagonal sum, and multiply to ${p.l * p.m}, the determinant. A rotation matrix would have no real eigenvalue: it spares no direction.`),
    },
    {
      id: 'praias',
      titulo: B('As duas praias, muito depois', 'The two beaches, much later'),
      gerar: r => ({ p: r.um([.1, .2, .3, .05]), q: r.um([.1, .2, .15, .05, .25]), N: r.um([600, 1200, 1800, 2400]) }),
      vale: p => { const l = 1 - p.p - p.q, n = Math.log(.01) / Math.log(l); return p.p !== p.q && Number.isInteger(red(p.N * p.q / (p.p + p.q), 8)) && Math.abs(n - Math.round(n)) > .03; },
      pedido: p => B(`Por ano, ${red(p.p * 100)}% das tartarugas do norte vão para o sul e ${red(p.q * 100)}% das do sul vão para o norte. São ${p.N} ao todo. Escreva a matriz que leva $[n; s]$ de um ano ao seguinte, a divisão que não muda mais, o segundo autovalor, e em quantos anos a distância até essa divisão cai a menos de 1% da inicial.`, `Each year, ${red(p.p * 100)}% of the northern turtles go south and ${red(p.q * 100)}% of the southern ones go north. There are ${p.N} in all. Write the matrix that takes $[n; s]$ from one year to the next, the split that no longer changes, the second eigenvalue, and in how many years the distance to that split falls below 1% of the initial one.`),
      campos: [{ id: 'A', t: 'mat', l: 2, k: 2, rot: B('Matriz do ano', 'Yearly matrix') }, { id: 'e', t: 'vet', n: 2, rot: B('Equilíbrio (norte, sul)', 'Equilibrium (north, south)') }, { id: 'l', t: 'num', rot: B('Segundo autovalor', 'Second eigenvalue') }, { id: 't', t: 'num', rot: B('Anos até menos de 1%', 'Years to below 1%') }],
      certo: p => ({ A: [red(1 - p.p), p.q, p.p, red(1 - p.q)], e: [red(p.N * p.q / (p.p + p.q)), red(p.N * p.p / (p.p + p.q))], l: red(1 - p.p - p.q), t: Math.ceil(Math.log(.01) / Math.log(1 - p.p - p.q)) }),
      erros: p => [
        { c: 'A', v: [red(1 - p.p), p.p, p.q, red(1 - p.q)], fb: B('Está transposta. Cada **coluna** diz para onde vai quem está numa praia, e por isso soma 1.', 'It is transposed. Each **column** says where the turtles of one beach go, so it adds up to 1.') },
        { c: 'e', v: [p.N / 2, p.N / 2], fb: B('Metade em cada só se as duas taxas fossem iguais. No equilíbrio, o número que sai é igual ao que chega.', 'Half on each only if both rates were equal. At equilibrium, the number leaving equals the number arriving.') },
        { c: 'e', v: [red(p.N * p.p / (p.p + p.q)), red(p.N * p.q / (p.p + p.q))], fb: B('Está trocado: a praia de onde saem mais tartarugas termina com menos.', 'It is swapped: the beach that loses more turtles ends up with fewer.') },
        { c: 'l', v: 1, fb: B('Esse é o primeiro, o do equilíbrio. O outro sai da soma da diagonal.', 'That is the first one, for the equilibrium. The other comes from the diagonal sum.') },
        { c: 't', v: Math.floor(Math.log(.01) / Math.log(1 - p.p - p.q)), fb: B('Com esse número ainda sobra um pouco mais de 1%. Arredonde para cima.', 'With that number slightly more than 1% is left. Round up.') },
      ],
      dicas: p => [
        B('Norte do ano que vem: quem fica no norte mais quem chega do sul. Essa é a primeira linha.', 'Next year’s north: those who stay plus those who arrive from the south. That is the first row.'),
        B(`No equilíbrio, $${p.p}n = ${p.q}s$ e $n + s = ${p.N}$. Um autovalor é 1, e os dois somam $${red(1 - p.p)} + ${red(1 - p.q)}$.`, `At equilibrium, $${p.p}n = ${p.q}s$ and $n + s = ${p.N}$. One eigenvalue is 1, and the two add to $${red(1 - p.p)} + ${red(1 - p.q)}$.`),
        B(`A distância é multiplicada por ${red(1 - p.p - p.q)} a cada ano. Procure o menor $t$ com $${red(1 - p.p - p.q)}^t < 0.01$.`, `The distance is multiplied by ${red(1 - p.p - p.q)} every year. Find the smallest $t$ with $${red(1 - p.p - p.q)}^t < 0.01$.`),
      ],
      concluir: () => B('A divisão inicial não importa: ela some à velocidade do segundo autovalor. O buscador que ordenou a web por importância usou a mesma ideia, com uma matriz de bilhões de linhas em que o equilíbrio é o ranking.', 'The initial split does not matter: it fades at the speed of the second eigenvalue. The search engine that ranked the web by importance used the same idea, with a matrix of billions of rows whose equilibrium is the ranking.'),
    },
    {
      id: 'potencia',
      titulo: B('Uma fórmula para o ano $n$', 'A formula for year $n$'),
      gerar: r => { const [u, v] = r.um(PARES.slice(0, 5)), [l, m] = r.um([[3, 1], [2, 1], [3, 2], [4, 2], [2, -1], [3, -1], [5, 2]]); return { u, v, l, m, c: r.int(1, 4), d: r.naoZero(-3, 3), A: monta(l, m, u, v) }; },
      vale: p => { const x = [p.c * p.u[0] + p.d * p.v[0], p.c * p.u[1] + p.d * p.v[1]]; return x[0] !== 0 && x[1] !== 0 && p.c !== p.d; },
      pedido: p => { const x = [p.c * p.u[0] + p.d * p.v[0], p.c * p.u[1] + p.d * p.v[1]]; return B(`A matriz $A = ${mat(p.A)}$ tem autovetores $u = ${par(p.u)}$, com $λ = ${p.l}$, e $v = ${par(p.v)}$, com $μ = ${p.m}$. Escreva $x = ${par(x)}$ como $p u + q v$. Depois dê a **primeira coordenada** de $A^n x$ em função de $n$, e a razão entre a segunda e a primeira coordenada quando $n$ cresce sem parar.`, `The matrix $A = ${mat(p.A)}$ has eigenvectors $u = ${par(p.u)}$, with $λ = ${p.l}$, and $v = ${par(p.v)}$, with $μ = ${p.m}$. Write $x = ${par(x)}$ as $p u + q v$. Then give the **first coordinate** of $A^n x$ in terms of $n$, and the ratio of the second to the first coordinate as $n$ grows without bound.`); },
      campos: [{ id: 'c', t: 'vet', n: 2, rot: B('$(p, q)$', '$(p, q)$') }, { id: 'f', t: 'expr', vars: ['n'], inteiro: true, dominio: { n: [0, 9] }, rot: B('Primeira coordenada de $A^n x$', 'First coordinate of $A^n x$') }, { id: 'r', t: 'num', rot: B('Razão no limite', 'Limiting ratio') }],
      certo: p => ({ c: [p.c, p.d], f: `${p.c * p.u[0]}*(${p.l})^n+(${p.d * p.v[0]})*(${p.m})^n`, r: `${p.u[1]}/${p.u[0]}` }),
      erros: p => { const x = [p.c * p.u[0] + p.d * p.v[0], p.c * p.u[1] + p.d * p.v[1]]; return [
        { c: 'c', v: x, fb: B('Essas são as coordenadas de $x$ na régua comum. O pedido são os pesos na régua dos autovetores: resolva o sistema.', 'Those are the coordinates of $x$ on the usual axes. The request is for the weights along the eigenvectors: solve the system.') },
        { c: 'f', v: `${x[0]}*(${p.l})^n`, fb: B('Só a parte na direção de $u$ cresce assim. A outra tem o próprio fator.', 'Only the part along $u$ grows like that. The other has its own factor.') },
        { c: 'f', v: `(${p.c})*(${p.l})^n+(${p.d})*(${p.m})^n`, fb: B('Os pesos estão certos. Falta multiplicar cada um pela primeira coordenada do seu autovetor.', 'The weights are right. You still have to multiply each by the first coordinate of its eigenvector.') },
        { c: 'r', v: `${p.v[1]}/${p.v[0]}`, fb: B('Essa é a direção do autovalor menor, a que perde.', 'That is the direction of the smaller eigenvalue, the one that loses.') },
        { c: 'r', v: `${p.u[0]}/${p.u[1]}`, fb: B('Está invertida: o pedido é a segunda sobre a primeira.', 'It is upside down: the request is the second over the first.') },
      ]; },
      dicas: p => [
        B('São duas equações, uma por coordenada, com incógnitas $p$ e $q$.', 'There are two equations, one per coordinate, with unknowns $p$ and $q$.'),
        B(`$(${p.u[0]})p + (${p.v[0]})q$ e $(${p.u[1]})p + (${p.v[1]})q$ precisam dar as coordenadas de $x$. Depois, $A^n x = p*${p.l}^n u + q*(${p.m})^n v$.`, `$(${p.u[0]})p + (${p.v[0]})q$ and $(${p.u[1]})p + (${p.v[1]})q$ must give the coordinates of $x$. Then $A^n x = p*${p.l}^n u + q*(${p.m})^n v$.`),
        B(`$p = ${p.c}$ e $q = ${p.d}$. Para $n$ grande, só o termo com ${p.l} importa, e a razão é a do vetor $u$.`, `$p = ${p.c}$ and $q = ${p.d}$. For large $n$, only the term with ${p.l} matters, and the ratio is that of the vector $u$.`),
      ],
      concluir: p => B(`Mil anos viram duas potências. E o sistema aponta para $${par(p.u)}$, seja qual for a partida, desde que ela tenha um pouco de $u$. Multiplicar e normalizar muitas vezes é o **método da potência**, usado para achar o autovetor principal de matrizes gigantes.`, `A thousand years become two powers. And the system points towards $${par(p.u)}$ whatever the start, as long as it contains some $u$. Multiplying and normalising many times is the **power method**, used to find the main eigenvector of giant matrices.`),
    },
    {
      id: 'projetar',
      titulo: B('Projete a matriz', 'Design the matrix'),
      gerar: r => { const [u, v] = r.um([[[1, 1], [1, -1]], [[2, 1], [1, 2]], [[1, 2], [2, -1]], [[3, 1], [1, 1]], [[1, 1], [1, 3]], [[2, 1], [-1, 1]]]), l = r.um([1, 1.5, 2, 3]), m = r.um([0, .5, .25, -.5]); return { u, v, l, m }; },
      pedido: p => B(`Sem roteiro. Um filtro de imagem precisa esticar por ${p.l} tudo o que está na direção $${par(p.u)}$ e multiplicar por ${p.m} o que está na direção $${par(p.v)}$. Escreva a matriz que faz isso. Depois diga por quanto ela multiplica as áreas.`, `No script. An image filter must stretch by ${p.l} everything in the direction $${par(p.u)}$ and multiply by ${p.m} whatever lies in the direction $${par(p.v)}$. Write the matrix that does it. Then say by how much it scales areas.`),
      figura: (p, v) => { const M = v.A?.length === 4 && v.A.every(Number.isFinite) ? [[v.A[0], v.A[1]], [v.A[2], v.A[3]]] : null; return { x: [-8, 8], y: [-8, 8], iguais: true, desc: B('Os dois vetores pedidos e as imagens deles pela sua matriz.', 'The two given vectors and their images under your matrix.'), itens: [{ k: 'vetor', v: p.u, cor: 'mar', rot: 'u' }, { k: 'vetor', v: p.v, cor: 'bruma', rot: 'v' }, ...(M ? [{ k: 'vetor', v: aplica(M, p.u), cor: 'ouro', rot: 'A u' }, { k: 'vetor', v: aplica(M, p.v), cor: 'coral', rot: 'A v' }] : [])] }; },
      campos: [{ id: 'A', t: 'mat', l: 2, k: 2, rot: B('$A$', '$A$') }, { id: 'd', t: 'num', rot: B('Fator das áreas', 'Area factor') }],
      livres: ['A'],
      certo: p => { const { u, v, l, m } = p, d = u[0] * v[1] - v[0] * u[1]; return { A: [`${l * u[0] * v[1] - m * v[0] * u[1]}/(${d})`, `${(m - l) * u[0] * v[0]}/(${d})`, `${(l - m) * u[1] * v[1]}/(${d})`, `${m * u[0] * v[1] - l * v[0] * u[1]}/(${d})`], d: red(Math.abs(l * m)) }; },
      falha: p => [{ A: [p.l, 0, 0, p.m] }, { A: [1, 0, 0, 1] }],
      conferir: (p, v, U) => {
        const M = [[v.A[0], v.A[1]], [v.A[2], v.A[3]]], ok = (x, k) => aplica(M, x).every((q, i) => Math.abs(q - k * x[i]) < 2e-2), a = ok(p.u, p.l), b = ok(p.v, p.m);
        if (a && b) return null;
        if (U.pertoDe(v.A[0], p.l) && U.pertoDe(v.A[3], p.m) && !v.A[1] && !v.A[2]) return { c: 'A', fb: B('Essa matriz estica nos eixos comuns. As direções pedidas são outras: primeiro escreva o ponto na régua de $u$ e $v$, estique, e volte.', 'That matrix stretches along the usual axes. The requested directions are different: first write the point in terms of $u$ and $v$, stretch, and go back.') };
        const [x, k, n] = a ? [p.v, p.m, 'v'] : [p.u, p.l, 'u'];
        return { c: 'A', fb: B(`${a ? 'Na direção $u$ está certo. ' : ''}Sua matriz leva $${n} = ${par(x)}$ para $${par(aplica(M, x).map(q => red(q, 3)))}$, e deveria levar para $${par(x.map(q => red(q * k, 3)))}$.`, `${a ? 'Along $u$ it is right. ' : ''}Your matrix takes $${n} = ${par(x)}$ to $${par(aplica(M, x).map(q => red(q, 3)))}$, and it should take it to $${par(x.map(q => red(q * k, 3)))}$.`) };
      },
      dicas: p => [
        B('Cada exigência, $A u = …$ e $A v = …$, dá duas equações. São quatro incógnitas.', 'Each requirement, $A u = …$ and $A v = …$, gives two equations. There are four unknowns.'),
        B('Junte os vetores nas colunas de $P$. Então $A P = P D$, em que $D$ tem os fatores na diagonal, e $A = P D P^-1$.', 'Put the vectors in the columns of $P$. Then $A P = P D$, where $D$ has the factors on its diagonal, and $A = P D P^-1$.'),
        B(`$P = [${p.u[0]}, ${p.v[0]}; ${p.u[1]}, ${p.v[1]}]$ e $D = [${p.l}, 0; 0, ${p.m}]$. As áreas são multiplicadas por $det(D)$, em módulo.`, `$P = [${p.u[0]}, ${p.v[0]}; ${p.u[1]}, ${p.v[1]}]$ and $D = [${p.l}, 0; 0, ${p.m}]$. Areas are scaled by $det(D)$, in absolute value.`),
      ],
      concluir: p => p.m === 0 ? B('Com fator zero numa direção, o plano inteiro vira uma reta: isso é uma **projeção**, e não há volta. É como se reduzem dados com muitas colunas às poucas direções que mais importam, assunto do Raccoon.ml.', 'With a zero factor in one direction, the whole plane becomes a line: this is a **projection**, and there is no way back. It is how data with many columns is reduced to the few directions that matter most, a topic for Raccoon.ml.') : B('$A = P D P^-1$ se lê da direita para a esquerda: traduzir para a régua dos autovetores, esticar cada eixo, traduzir de volta.', '$A = P D P^-1$ reads from right to left: translate into eigenvector coordinates, stretch each axis, translate back.'),
    },
  ],
  fecho: {
    limites: B('Nem toda matriz tem autovetores reais (um giro não tem) nem direções suficientes para cobrir o plano. E, se os dois maiores autovalores têm quase o mesmo módulo, o método da potência demora muito.', 'Not every matrix has real eigenvectors (a rotation has none) or enough directions to span the plane. And if the two largest eigenvalues are nearly equal in absolute value, the power method takes very long.'),
    trabalho: B('Ranking de páginas, vibração de pontes, estabilidade de sistemas de controle, redução de dimensões, modelos de população. Se o maior autovalor, em módulo, passa de 1, o sistema cresce; se fica abaixo, ele morre.', 'Page ranking, bridge vibration, stability of control systems, dimensionality reduction, population models. If the largest eigenvalue, in absolute value, is above 1, the system grows; if below, it dies out.'),
  },
};
