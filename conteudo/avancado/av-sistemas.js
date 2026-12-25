import { B, pol, par, vezes, aplica, det2, r as red } from './_base.js';

const eq = (c, d) => `${pol([[c[0], 'x'], [c[1], 'y'], [c[2] || 0, 'z']])} = ${d}`;
const det3 = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);

export default {
  id: 'av-sistemas', estrato: 'sistemas', mundo: 4, quem: 'axiom', minutos: 45,
  titulo: B('Resolver sem chute', 'Solving without guessing'),
  resumo: B('Eliminação de Gauss, sistemas sem saída e com infinitas saídas, e um problema de mistura.', 'Gaussian elimination, systems with no solution or infinitely many, and a mixing problem.'),
  caso: [
    B('Um aquário precisa encher um tanque novo com água de três reservatórios. Cada um tem uma salinidade e uma temperatura. O tanque pede um volume, uma salinidade e uma temperatura exatos. Quanto abrir de cada registro?', 'An aquarium must fill a new tank with water from three reservoirs. Each one has its own salinity and temperature. The tank needs an exact volume, salinity and temperature. How much should each valve release?'),
    B('Tentar valores até acertar funciona com um registro. Com três, cada ajuste estraga os outros dois. A eliminação resolve isso em poucos passos, e também avisa quando a resposta não existe.', 'Trying values until it works is fine with one valve. With three, every adjustment ruins the other two. Elimination settles it in a few steps, and it also tells you when there is no answer.'),
  ],
  ideia: [
    B('Cada equação é uma exigência. Em $2x + y = 7$ e $6x - y = 1$, um par $(x, y)$ só serve se cumprir as duas ao mesmo tempo.', 'Each equation is a requirement. In $2x + y = 7$ and $6x - y = 1$, a pair $(x, y)$ only works if it meets both at once.'),
    B('**Por que somar linhas é permitido?** Se um par cumpre as duas equações, ele cumpre também qualquer soma delas. E dá para voltar atrás: basta subtrair o que foi somado. Nada se perde e nada aparece, então o conjunto de soluções é o mesmo.', '**Why may we add rows?** If a pair satisfies both equations, it satisfies any sum of them too. And the step can be undone: subtract what was added. Nothing is lost and nothing appears, so the solution set stays the same.'),
    B('A eliminação usa isso para fabricar zeros. Guardamos só os números, numa matriz com os coeficientes e o lado direito, e zeramos o que está abaixo de cada **pivô**, o primeiro número não nulo da linha. No fim a última equação tem uma incógnita só, e voltamos de baixo para cima.', 'Elimination uses that to create zeros. We keep only the numbers, in a matrix with the coefficients and the right-hand side, and clear everything below each **pivot**, the first nonzero number in a row. At the end the last equation has a single unknown, and we climb back up.'),
    B('A forma final também conta quantas soluções existem. Uma linha $[0, 0, 5]$ diz $0 = 5$: impossível. Uma linha $[0, 0, 0]$ não exige nada: sobra liberdade, e há infinitas soluções.', 'The final form also tells how many solutions exist. A row $[0, 0, 5]$ says $0 = 5$: impossible. A row $[0, 0, 0]$ demands nothing: there is freedom left, and infinitely many solutions.'),
  ],
  exemplo: {
    titulo: B('Um sistema 2 × 2, do começo ao fim', 'A 2 × 2 system, start to finish'),
    passos: [
      B('O sistema $2x + y = 7$ e $6x - y = 1$ vira a matriz $[2, 1, 7; 6, -1, 1]$.', 'The system $2x + y = 7$ and $6x - y = 1$ becomes the matrix $[2, 1, 7; 6, -1, 1]$.'),
      B('O pivô é 2 e abaixo dele há 6. Para zerar o 6, somo à linha 2 a linha 1 vezes $-6/2 = -3$.', 'The pivot is 2 and below it there is a 6. To clear the 6, I add row 1 times $-6/2 = -3$ to row 2.'),
      B('A conta vale para a linha inteira, com o lado direito junto: $[6 - 6, -1 - 3, 1 - 21] = [0, -4, -20]$.', 'The operation applies to the whole row, right-hand side included: $[6 - 6, -1 - 3, 1 - 21] = [0, -4, -20]$.'),
      B('A linha 2 agora diz $-4y = -20$, então $y = 5$.', 'Row 2 now says $-4y = -20$, so $y = 5$.'),
      B('Subo para a linha 1: $2x + 5 = 7$, logo $x = 1$.', 'I climb to row 1: $2x + 5 = 7$, so $x = 1$.'),
      B('Confiro nas equações **originais**: $2*1 + 5 = 7$ e $6*1 - 5 = 1$. Conferir na matriz já mexida não pega um erro de conta.', 'I check in the **original** equations: $2*1 + 5 = 7$ and $6*1 - 5 = 1$. Checking in the reduced matrix would not catch a slip.'),
    ],
  },
  exercicios: [
    {
      id: 'multiplicador',
      titulo: B('O número que fabrica o zero', 'The number that makes the zero'),
      gerar: r => {
        const a = r.um([2, 3, 4, 5]), c = r.naoZero(-7, 7), b = r.naoZero(-5, 5), d = r.naoZero(-5, 5), x = r.naoZero(-5, 5), y = r.naoZero(-5, 5);
        return { A: [[a, b], [c, d]], x, y, s: [a * x + b * y, c * x + d * y] };
      },
      vale: p => det2(p.A) !== 0 && Math.abs(p.A[1][0]) !== p.A[0][0] && p.x !== p.y && p.s[0] !== 0 && p.s[1] !== 0,
      pedido: p => B(`Resolva $${eq(p.A[0], p.s[0])}$ e $${eq(p.A[1], p.s[1])}$ por eliminação. Primeiro, o número $k$ que faz $L_2 + k L_1$ zerar o $x$. Depois, o que sobra na linha 2. Por fim, a solução.`, `Solve $${eq(p.A[0], p.s[0])}$ and $${eq(p.A[1], p.s[1])}$ by elimination. First, the number $k$ that makes $L_2 + k L_1$ clear the $x$. Then what is left in row 2. Finally, the solution.`),
      campos: [
        { id: 'k', t: 'num', rot: B('$k$', '$k$') },
        { id: 'lin', t: 'vet', n: 2, rot: B('Linha 2 nova: coeficiente de $y$ e lado direito', 'New row 2: coefficient of $y$ and right-hand side') },
        { id: 's', t: 'vet', n: 2, rot: B('Solução $(x, y)$', 'Solution $(x, y)$') },
      ],
      certo: p => { const [[a, b], [c, d]] = p.A; return { k: `${-c}/${a}`, lin: [`${d * a - c * b}/${a}`, `${p.s[1] * a - c * p.s[0]}/${a}`], s: [p.x, p.y] }; },
      erros: p => { const [[a, b], [c, d]] = p.A; return [
        { c: 'k', v: -c, fb: B(`Com $k = ${-c}$, o coeficiente de $x$ fica $${c} + (${-c})*${a} = ${c - c * a}$. Falta dividir pelo pivô.`, `With $k = ${-c}$, the coefficient of $x$ becomes $${c} + (${-c})*${a} = ${c - c * a}$. You still have to divide by the pivot.`) },
        { c: 'lin', v: [`${d * a - c * b}/${a}`, p.s[1]], fb: B('O coeficiente está certo, mas a operação vale para a linha inteira: o lado direito também recebe $k$ vezes o da linha 1.', 'The coefficient is right, but the operation applies to the whole row: the right-hand side also gets $k$ times the one in row 1.') },
      ]; },
      dicas: p => [
        B('O que você precisa somar ao coeficiente de $x$ da linha 2 para ele virar zero?', 'What must be added to the coefficient of $x$ in row 2 to turn it into zero?'),
        B(`Resolva $${p.A[1][0]} + k*${p.A[0][0]} = 0$. Frações são bem-vindas.`, `Solve $${p.A[1][0]} + k*${p.A[0][0]} = 0$. Fractions are welcome.`),
        B(`$k = ${-p.A[1][0]}/${p.A[0][0]}$. Agora multiplique a linha 1 inteira por $k$, some à linha 2, tire $y$ da linha nova e suba para achar $x$.`, `$k = ${-p.A[1][0]}/${p.A[0][0]}$. Now multiply all of row 1 by $k$, add it to row 2, get $y$ from the new row and climb back to find $x$.`),
      ],
      concluir: () => B('O multiplicador é sempre o número que quero zerar, com o sinal trocado, dividido pelo pivô. Por isso o pivô nunca pode ser zero: se for, troque de linha.', 'The multiplier is always the number I want to clear, with its sign flipped, divided by the pivot. That is why a pivot can never be zero: if it is, swap rows.'),
    },
    {
      id: 'escada',
      titulo: B('Três incógnitas, em escada', 'Three unknowns, in steps'),
      gerar: r => {
        const L = [[1, 0, 0], [r.naoZero(-3, 3), 1, 0], [r.naoZero(-3, 3), r.naoZero(-2, 2), 1]];
        const U = [[r.um([1, 2, -1]), r.int(-3, 3), r.int(-3, 3)], [0, r.um([1, 2, 3, -1]), r.naoZero(-3, 3)], [0, 0, r.um([1, 2, -2, 3])]];
        const A = vezes(L, U), s = [r.naoZero(-4, 4), r.naoZero(-4, 4), r.naoZero(-4, 4)];
        return { A, U, s, b: aplica(A, s), y: aplica(U, s) };
      },
      vale: p => p.A.flat().every(x => Math.abs(x) < 15) && p.A.every(l => l.filter(x => x).length > 1) && p.A[1][0] && p.A[2][0] && new Set(p.s).size === 3,
      pedido: () => B('Leve a matriz à forma de escada com as operações de linha: abaixo de cada pivô, só zeros. Depois leia a solução de baixo para cima.', 'Take the matrix to echelon form with row operations: only zeros below each pivot. Then read the solution from the bottom up.'),
      linhas: p => ({ M: p.A.map((l, i) => [...l, p.b[i]]), colunas: 3 }),
      campos: [{ id: 's', t: 'vet', n: 3, rot: B('Solução $(x, y, z)$', 'Solution $(x, y, z)$') }],
      certo: p => ({ s: p.s }),
      erros: p => [{ c: 's', v: p.y.map((v, i) => `${v}/${p.U[i][i]}`), fb: B('Você dividiu cada lado direito pelo pivô, mas as linhas de cima ainda têm outras incógnitas. Comece por $z$ e substitua para cima.', 'You divided each right-hand side by its pivot, but the upper rows still contain other unknowns. Start with $z$ and substitute upwards.') }],
      dicas: p => [
        B('Trabalhe uma coluna por vez: primeiro zere o que está abaixo do pivô da coluna 1, depois passe para a coluna 2.', 'Work one column at a time: first clear what is below the pivot in column 1, then move to column 2.'),
        B(`Para a linha 2, some a linha 1 vezes $${-p.A[1][0]}/${p.A[0][0]}$. Para a linha 3, some a linha 1 vezes $${-p.A[2][0]}/${p.A[0][0]}$.`, `For row 2, add row 1 times $${-p.A[1][0]}/${p.A[0][0]}$. For row 3, add row 1 times $${-p.A[2][0]}/${p.A[0][0]}$.`),
        B(`A última linha da escada dá $z = ${p.s[2]}$. Ponha esse valor na linha 2 para achar $y$, e os dois na linha 1 para achar $x$.`, `The last row of the echelon form gives $z = ${p.s[2]}$. Put that in row 2 to find $y$, and both in row 1 to find $x$.`),
      ],
      concluir: () => B('Para $n$ incógnitas, isso custa perto de $2n^3/3$ operações. Mil incógnitas são centenas de milhões de contas, trabalho de menos de um segundo para um computador.', 'For $n$ unknowns, this costs about $2n^3/3$ operations. A thousand unknowns mean hundreds of millions of steps, less than a second of work for a computer.'),
    },
    {
      id: 'parametro',
      titulo: B('Quando a resposta some', 'When the answer vanishes'),
      gerar: r => { const a = r.naoZero(-5, 5), c = r.um([2, 3, 4, -2, -3]), b = r.naoZero(-6, 6); return { a, c, b, k: a * c, d: b * c }; },
      vale: p => Math.abs(p.a) > 1,
      pedido: p => B(`Em $${pol([[1, 'x'], [p.a, 'y']])} = ${p.b}$ e $${pol([[p.c, 'x'], [1, 'k y']])} = d$, há um valor de $k$ que destrói a solução única. Ache esse $k$. Com ele, ache o $d$ que ainda deixa soluções, e diga quantas soluções há com qualquer outro $d$.`, `In $${pol([[1, 'x'], [p.a, 'y']])} = ${p.b}$ and $${pol([[p.c, 'x'], [1, 'k y']])} = d$, one value of $k$ destroys the unique solution. Find that $k$. With it, find the $d$ that still allows solutions, and say how many solutions there are for any other $d$.`),
      figura: (p, v) => {
        const k = Number.isFinite(v.k) ? v.k : 0, d = Number.isFinite(v.d) ? v.d : p.d, R = (A, C) => (A ? { k: 'curva', f: x => (C - x * (A.x)) / A.y } : null);
        return { x: [-8, 8], y: [-8, 8], desc: B('Duas retas no plano, uma para cada equação. A segunda muda conforme k e d.', 'Two lines on the plane, one per equation. The second one changes with k and d.'), itens: [
          { ...R({ x: 1, y: p.a }, p.b), cor: 'ouro' },
          k ? { ...R({ x: p.c, y: k }, d), cor: 'mar' } : { k: 'seg', a: [d / p.c, -8], b: [d / p.c, 8], cor: 'mar' }] };
      },
      campos: [
        { id: 'k', t: 'num', rot: B('$k$ sem solução única', '$k$ with no unique solution') },
        { id: 'd', t: 'num', rot: B('$d$ que ainda deixa soluções', '$d$ that still allows solutions') },
        { id: 'q', t: 'op', rot: B('Com esse $k$ e outro $d$', 'With that $k$ and another $d$'), ops: [['uma', B('exatamente uma solução', 'exactly one solution')], ['nenhuma', B('nenhuma solução', 'no solution')], ['infinitas', B('infinitas soluções', 'infinitely many solutions')]] },
      ],
      certo: p => ({ k: p.k, d: p.d, q: 'nenhuma' }),
      erros: p => [
        { c: 'k', v: p.a, fb: B('Esse é o coeficiente da linha 1. A linha 2 inteira precisa ser um múltiplo dela, e o fator aparece na coluna do $x$.', 'That is the coefficient in row 1. The whole of row 2 must be a multiple of it, and the factor shows up in the $x$ column.') },
        { c: 'd', v: p.b, fb: B('Se o lado esquerdo foi multiplicado, o direito também precisa ser, senão as duas linhas se contradizem.', 'If the left side was multiplied, the right side must be too, otherwise the two rows contradict each other.') },
        { c: 'q', v: 'infinitas', fb: B('Infinitas só quando as duas equações dizem a mesma coisa. Com outro $d$, a eliminação chega a $0 = $ um número diferente de zero.', 'Infinitely many only when both equations say the same thing. With another $d$, elimination reaches $0 = $ a nonzero number.') },
        { c: 'q', v: 'uma', fb: B('Para haver uma só, as retas precisariam se cruzar, e com esse $k$ elas têm a mesma inclinação.', 'For exactly one, the lines would have to cross, and with this $k$ they have the same slope.') },
      ],
      dicas: p => [
        B('Pense nas duas retas. O que precisa acontecer para elas não se cruzarem em um ponto só?', 'Think of the two lines. What must happen for them not to cross at a single point?'),
        B(`Elimine o $x$: some à linha 2 a linha 1 vezes $${-p.c}$. O coeficiente de $y$ que sobra precisa ser zero.`, `Eliminate $x$: add row 1 times $${-p.c}$ to row 2. The remaining coefficient of $y$ must be zero.`),
        B(`Sobra $(k - (${p.a * p.c})) y = d - (${p.b * p.c})$. Zere os dois lados, um de cada vez.`, `You get $(k - (${p.a * p.c})) y = d - (${p.b * p.c})$. Make each side zero, one at a time.`),
      ],
      concluir: () => B('Retas paralelas: nenhuma solução. Retas coincidentes: infinitas. O número $a d - b c$, o determinante, avisa antes: quando ele é zero, a solução única não existe.', 'Parallel lines: no solution. Coinciding lines: infinitely many. The number $a d - b c$, the determinant, warns you in advance: when it is zero, there is no unique solution.'),
    },
    {
      id: 'mistura',
      titulo: B('Três registros para um tanque', 'Three valves, one tank'),
      gerar: r => {
        const V = r.um([1000, 2000, 2500, 5000]), u = V / 10, x = [r.int(1, 6) * u, r.int(1, 6) * u]; x.push(V - x[0] - x[1]);
        const s = r.varios([5, 10, 20, 30, 35, 40], 3), t = r.varios([8, 12, 15, 18, 20, 24, 28], 3);
        return { V, x, s, t, S: red(aplica([s], x)[0] / V), T: red(aplica([t], x)[0] / V) };
      },
      vale: p => p.x[2] > 0 && new Set(p.x).size === 3 && det3([[1, 1, 1], p.s, p.t]) !== 0,
      pedido: p => B(`Agora o caso do aquário. O tanque pede $${p.V / 1000}$ m³ de água com $${p.S}$ g/L de sal a $${p.T}$ °C. Suponha que os volumes se somam e que um litro de qualquer das três precisa do mesmo calor para subir 1 °C; assim a temperatura final é a média ponderada pelos volumes. Escreva a matriz do sistema (três coeficientes e o lado direito, uma exigência por linha) e quantos **litros** saem de cada reservatório.`, `Now the aquarium. The tank needs $${p.V / 1000}$ m³ of water with $${p.S}$ g/L of salt at $${p.T}$ °C. Assume that volumes add up and that a litre of any of the three takes the same heat to warm by 1 °C, so the final temperature is the average weighted by volume. Write the matrix of the system (three coefficients and the right-hand side, one requirement per row) and how many **litres** come from each reservoir.`),
      tabela: p => ({ cab: [B('Reservatório', 'Reservoir'), B('Sal (g/L)', 'Salt (g/L)'), B('Temperatura (°C)', 'Temperature (°C)')], linhas: ['A', 'B', 'C'].map((n, i) => [n, `$${p.s[i]}$`, `$${p.t[i]}$`]) }),
      campos: [
        { id: 'M', t: 'mat', l: 3, k: 4, div: 3, rot: B('Matriz do sistema', 'System matrix') },
        { id: 'x', t: 'vet', n: 3, rot: B('Litros de A, B e C', 'Litres from A, B and C') },
      ],
      livres: ['M'],
      falha: p => [{ M: [1, 0, 0, p.x[0], 0, 1, 0, p.x[1], 0, 0, 1, p.x[2]] }],
      aceita: p => [{ M: [...p.s, red(p.S * p.V), 1, 1, 1, p.V, ...p.t, red(p.T * p.V)] }],
      certo: p => ({ M: [[1, 1, 1, p.V], [...p.s, red(p.S * p.V)], [...p.t, red(p.T * p.V)]], x: p.x }),
      erros: p => [{ c: 'x', v: p.x.map(v => `${v}/1000`), fb: B('Os números estão certos, mas em metros cúbicos. A pergunta pede litros: 1 m³ tem 1000 L.', 'The numbers are right, but in cubic metres. The question asks for litres: 1 m³ holds 1000 L.') }],
      conferir: (p, v, U) => {
        const L = [0, 1, 2].map(i => v.M.slice(i * 4, i * 4 + 4)), C = L.map(l => l.slice(0, 3));
        const falha = q => L.findIndex(l => !U.pertoDe(l[0] * q[0] + l[1] * q[1] + l[2] * q[2], l[3], 1e-7));
        const i = falha(p.x);
        if (i >= 0) {
          if (falha(p.x.map(w => w / 1000)) < 0) return { c: 'M', fb: B('A matriz fecha com o volume em m³, e as respostas estão em litros. Use a mesma unidade nos dois.', 'The matrix works with volume in m³, and the answers are in litres. Use the same unit in both.') };
          if (L.some(l => [p.S, p.T].some(z => U.pertoDe(l[3], z)))) return { c: 'M', fb: B('A média de sal vale para a mistura toda. Multiplique pelo volume: gramas de sal que entram = concentração final vezes volume total. O mesmo vale para a temperatura.', 'The average salt holds for the whole mix. Multiply by the volume: grams of salt going in = final concentration times total volume. The same goes for temperature.') };
          return { c: 'M', fb: B(`A linha ${i + 1} não é cumprida pela mistura certa. Que exigência ela representa: volume, sal ou calor?`, `Row ${i + 1} is not met by the right mix. Which requirement does it stand for: volume, salt or heat?`) };
        }
        // a solução certa também cumpre x = 200, y = 300…: a matriz pedida é a das três exigências do enunciado
        const exig = [[1, 1, 1, p.V], [...p.s, p.S * p.V], [...p.t, p.T * p.V]];
        const solta = L.findIndex(l => !exig.some(e => { const k = l[0] / e[0]; return k && l.every((z, j) => U.pertoDe(z, k * e[j], 1e-7)); }));
        if (solta >= 0) return { c: 'M', fb: B(`A linha ${solta + 1} é verdadeira para a mistura, mas não é uma das exigências do tanque. Escreva o volume, o sal e o calor com os números da tabela, antes de escalonar.`, `Row ${solta + 1} is true for the mix, but it is not one of the tank’s requirements. Write volume, salt and heat with the numbers from the table, before any elimination.`) };
        return det3(C) === 0 ? { c: 'M', fb: B('As três linhas repetem a mesma informação. Volume, sal e temperatura precisam aparecer.', 'The three rows repeat the same information. Volume, salt and temperature must all appear.') } : null;
      },
      dicas: p => [
        B('Uma linha para cada exigência. A primeira é a mais simples: os três volumes somam o volume do tanque.', 'One row per requirement. The first is the simplest: the three volumes add up to the tank volume.'),
        B(`Sal: $${p.s[0]}x + ${p.s[1]}y + ${p.s[2]}z$ são os gramas que entram. Quantos gramas precisa ter o tanque inteiro?`, `Salt: $${p.s[0]}x + ${p.s[1]}y + ${p.s[2]}z$ is the grams going in. How many grams must the whole tank hold?`),
        B(`Em litros, o volume é $${p.V}$ e o lado direito do sal é $${p.S}*${p.V} = ${red(p.S * p.V)}$. O da temperatura segue a mesma ideia. Depois, escalone.`, `In litres, the volume is $${p.V}$ and the right-hand side for salt is $${p.S}*${p.V} = ${red(p.S * p.V)}$. Temperature follows the same idea. Then run the elimination.`),
      ],
      concluir: p => B(`Confira de cabeça: ${p.x.join(' + ')} = ${p.V} litros. Se algum volume saísse negativo, a mistura pedida seria impossível com essas águas, mesmo com o sistema resolvido.`, `A quick check: ${p.x.join(' + ')} = ${p.V} litres. Had any volume come out negative, the requested mix would be impossible with these waters, even with the system solved.`),
    },
    {
      id: 'infinitas',
      titulo: B('Todas as saídas de uma vez', 'Every solution at once'),
      gerar: r => { const A = [[1, r.naoZero(-3, 3), r.naoZero(-3, 3)], [r.um([2, 3, -2]), r.naoZero(-4, 4), r.naoZero(-4, 4)]], P = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; return { A, P, b: aplica(A, P), d: [A[0][1] * A[1][2] - A[0][2] * A[1][1], A[0][2] * A[1][0] - A[0][0] * A[1][2], A[0][0] * A[1][1] - A[0][1] * A[1][0]] }; },
      vale: p => p.d.every(x => x !== 0) && p.P.some(x => x) && p.b.some(x => x),
      pedido: p => B(`Há duas exigências e três incógnitas: $${eq(p.A[0], p.b[0])}$ e $${eq(p.A[1], p.b[1])}$. Descreva todas as soluções como $P + t v$: um ponto $P$ que serve e uma direção $v$ em que se pode andar sem estragar nada.`, `There are two requirements and three unknowns: $${eq(p.A[0], p.b[0])}$ and $${eq(p.A[1], p.b[1])}$. Describe every solution as $P + t v$: one point $P$ that works and a direction $v$ you can move along without breaking anything.`),
      campos: [{ id: 'P', t: 'vet', n: 3, rot: B('Um ponto $P$', 'A point $P$') }, { id: 'v', t: 'vet', n: 3, rot: B('Uma direção $v$', 'A direction $v$') }],
      livres: ['P', 'v'],
      certo: p => ({ P: p.P, v: p.d }),
      conferir: (p, v, U) => {
        for (let i = 0; i < 2; i++) { const s = aplica([p.A[i]], v.P)[0]; if (!U.pertoDe(s, p.b[i])) return { c: 'P', fb: B(`Na equação ${i + 1}, esse ponto dá ${red(s, 3)} e deveria dar ${p.b[i]}.`, `In equation ${i + 1}, that point gives ${red(s, 3)} and it should give ${p.b[i]}.`) }; }
        if (v.v.every(x => x === 0)) return { c: 'v', fb: B('A direção nula não sai do lugar. Procure uma que se mova.', 'The zero direction goes nowhere. Look for one that moves.') };
        for (let i = 0; i < 2; i++) { const s = aplica([p.A[i]], v.v)[0]; if (!U.pertoDe(s, 0)) return { c: 'v', fb: aplica(p.A, v.v).every((q, j) => U.pertoDe(q, p.b[j])) ? B('Isso é outro ponto que serve, não uma direção. A diferença entre dois pontos que servem é uma direção.', 'That is another point that works, not a direction. The difference between two points that work is a direction.') : B(`Andar nessa direção muda a equação ${i + 1} em ${red(s, 3)}. A direção precisa somar zero nas duas equações.`, `Moving that way changes equation ${i + 1} by ${red(s, 3)}. The direction must add zero to both equations.`) }; }
        return null;
      },
      dicas: p => [
        B('Sobra uma incógnita livre. Escolha um valor qualquer para $z$ e resolva o resto.', 'One unknown is free. Pick any value for $z$ and solve the rest.'),
        B('Para a direção, troque os lados direitos por zero: quem não muda nenhuma equação pode ser somado à vontade.', 'For the direction, replace the right-hand sides with zero: whatever changes no equation can be added freely.'),
        B(`Com $z = 0$ você acha $P$. Com lados direitos zero e $z = 1$, acha $v$. Aqui $v$ é múltiplo de $${par(p.d)}$.`, `With $z = 0$ you find $P$. With zero right-hand sides and $z = 1$, you find $v$. Here $v$ is a multiple of $${par(p.d)}$.`),
      ],
      concluir: () => B('Toda solução é uma solução particular mais o que o sistema não enxerga. Essa parte invisível se chama **núcleo** da matriz, e volta na próxima missão.', 'Every solution is one particular solution plus whatever the system cannot see. That invisible part is called the **null space** of the matrix, and it returns in the next mission.'),
    },
  ],
  fecho: {
    limites: B('A eliminação é exata com frações. No computador, com arredondamento, um pivô muito pequeno amplia os erros. Por isso os programas trocam linhas para usar o maior pivô disponível.', 'Elimination is exact with fractions. On a computer, with rounding, a tiny pivot magnifies errors. That is why programs swap rows to use the largest pivot available.'),
    trabalho: B('É o que roda por trás de `numpy.linalg.solve`, de simulações de estruturas e circuitos e do ajuste de modelos. No dia a dia, seu trabalho é montar as equações com as unidades certas e reconhecer um sistema sem solução.', 'This is what runs behind `numpy.linalg.solve`, structural and circuit simulations, and model fitting. Day to day, your job is to set up the equations with the right units and to recognise a system with no solution.'),
  },
};
