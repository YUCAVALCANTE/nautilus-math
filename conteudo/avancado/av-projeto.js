import { B, faixa, r as red } from './_base.js';

// O fenômeno sorteado: vazão medida no casco, em litros por hora. A pessoa não sabe qual é a lei.
const LEIS = {
  reta: p => t => p.A + p.k * t,
  quad: p => t => p.A + p.k * t * t,
  exp: p => t => p.A * Math.exp(-p.k * t),
};
const T = [0, 2, 4, 6, 8, 10];
const soma = l => l.reduce((a, b) => a + b, 0);
export const lei = p => LEIS[p.tipo](p);
// reta de mínimos quadrados
export function ajuste(x, y) { const n = x.length, sx = soma(x), sy = soma(y), sxx = soma(x.map(q => q * q)), sxy = soma(x.map((q, i) => q * y[i])), a = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { a, b: (sy - a * sx) / n, sx, sy, sxx, sxy, n }; }
export const residuos = p => { const { a, b } = ajuste(T, p.y); return p.y.map((v, i) => v - (a * T[i] + b)); };
// simpson em f, para somar a vazão do modelo da pessoa
export const integra = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
export const instante = p => (p.tipo === 'reta' ? (p.L - p.A) / p.k : p.tipo === 'quad' ? Math.sqrt((p.L - p.A) / p.k) : Math.log(p.A / p.L) / p.k);
const sinais = l => l.map(x => (x > 0 ? '+' : '-')).join('');

const dados = {
  id: 'dados',
  gerar: r => {
    const tipo = r.um(['reta', 'quad', 'exp']), A = tipo === 'exp' ? r.int(60, 140) * 10 : r.int(20, 60) * 5;
    const k = tipo === 'reta' ? r.int(12, 40) : tipo === 'quad' ? r.int(4, 15) : r.um([.08, .1, .12, .15, .18]);
    const f = LEIS[tipo]({ A, k }), y = T.map((t, i) => Math.round(f(t) * (1 + (r.f() - .5) * .018 * (i === 0 ? .4 : 1))));
    const t = r.int(115, 150) / 10;
    return { tipo, A, k, y, L: Math.round(f(t) / 5) * 5 };
  },
  vale: p => { const s = sinais(residuos(p)), trocas = [...s].filter((c, i) => i && c !== s[i - 1]).length; return new Set(p.y).size === 6 && (p.tipo === 'reta' ? trocas >= 3 : trocas === 2 && s[0] === '+' && s[5] === '+') && instante(p) > 10.6 && instante(p) < 16; },
};
const tabela = p => ({ cab: [B('Hora', 'Hour'), ...T.map(t => B(String(t), String(t)))], linhas: [[B('Vazão (L/h)', 'Flow (L/h)'), ...p.y.map(String)]] });
const quadro = (p, itens, alto = 1.15, ate = 11) => ({ x: [0, ate], y: [0, Math.max(...p.y, p.L) * alto], rotX: 'h', rotY: 'L/h', itens: [...itens, ...p.y.map((v, i) => ({ k: 'ponto', p: [T[i], v], cor: 'coral' }))] });
const tolA = p => Math.max(.02, Math.abs(ajuste(T, p.y).a) * .004), tolB = p => Math.max(.1, Math.abs(ajuste(T, p.y).b) * .004);
// as duas pontas da margem de 5%, uma antes e outra depois da hora prevista
const temMargem = (p, ns) => { const l = [1 / 1.05, 1 / .95].map(c => instante({ ...p, L: p.L * c })).sort((a, b) => a - b), t = instante(p), d = [...new Set(ns)].filter(n => n > 5 && n < 25); return d.some(a => a < t && Math.abs(a - l[0]) <= .04 * l[0] && d.some(b => b > t && Math.abs(b - l[1]) <= .04 * l[1] && d.some(c => c > a && c < b))); };
const temPerto = (ns, v, e) => ns.some(n => Math.abs(n - v) <= Math.abs(v) * e);

export default {
  id: 'av-projeto', estrato: 'projeto', mundo: 11, quem: 'nautilus', minutos: 90, projeto: true,
  titulo: B('Do problema ao modelo', 'From the problem to the model'),
  resumo: B('Projeto aberto com medidas só suas: ajustar, desconfiar, escolher a lei, prever com margem e defender.', 'Open project with measurements that are yours alone: fit, doubt, choose the law, predict with a margin and defend it.'),
  caso: [
    B('Há água entrando no casco. Um medidor registrou a vazão a cada duas horas e não vai registrar mais nada. O comandante precisa saber em que hora a vazão chega a um certo limite e quanta água terá entrado até lá.', 'Water is entering the hull. A gauge recorded the flow every two hours and will record nothing more. The commander needs to know at what hour the flow reaches a certain limit and how much water will have come in by then.'),
    B('Os números abaixo foram sorteados para você, e outra pessoa tem outros. Ninguém vai dizer qual fórmula usar. O modelo é aceito se prever bem, inclusive em horas que não estão na sua tabela.', 'The numbers below were drawn for you, and someone else has different ones. Nobody will tell you which formula to use. The model is accepted if it predicts well, including at hours that are not in your table.'),
  ],
  ideia: [
    B('**O que é a melhor reta?** Para uma reta $y = a t + b$, cada medida deixa um **resíduo**, o valor medido menos o previsto. Os mínimos quadrados escolhem $a$ e $b$ que deixam menor a soma $S$ dos quadrados dos resíduos.', '**What is the best line?** For a line $y = a t + b$, each measurement leaves a **residual**, the measured value minus the predicted one. Least squares chooses the $a$ and $b$ that make the sum $S$ of squared residuals smallest.'),
    B('$S$ é uma função de duas variáveis, $a$ e $b$, em forma de vale. No fundo, as duas derivadas parciais são zero. Escrever isso dá um sistema 2 × 2, as **equações normais**: $$[soma(; ; t^2), soma(; ; t); soma(; ; t), n] [a; b] = [soma(; ; t y); soma(; ; y)]$$', '$S$ is a function of two variables, $a$ and $b$, shaped like a valley. At the bottom, both partial derivatives are zero. Writing that down gives a 2 × 2 system, the **normal equations**: $$[soma(; ; t^2), soma(; ; t); soma(; ; t), n] [a; b] = [soma(; ; t y); soma(; ; y)]$$'),
    B('**Ajustar não é acertar.** Sempre existe uma melhor reta, mesmo para dados que não são retos. Quem avisa são os resíduos: se eles mudam de sinal sem ordem, é ruído. Se formam um arco (positivos, negativos, positivos), a reta está errada, e nenhum ajuste a conserta.', '**Fitting is not being right.** There is always a best line, even for data that is not straight. The residuals tell you: if their signs change in no order, it is noise. If they form an arc (positive, negative, positive), the line is wrong, and no tuning will fix it.'),
    B('**Descobrir a lei.** Olhe como $y$ muda em passos iguais de $t$. Diferenças quase constantes: reta. Diferenças que crescem num ritmo constante: $t^2$. **Razões** quase constantes entre medidas vizinhas: exponencial. Escolha duas medidas distantes para achar os números da fórmula.', '**Finding the law.** Look at how $y$ changes over equal steps of $t$. Nearly constant differences: a line. Differences that grow at a constant rate: $t^2$. Nearly constant **ratios** between neighbouring measurements: exponential. Pick two measurements far apart to find the numbers in the formula.'),
  ],
  exemplo: {
    titulo: B('Medidas 5, 7, 12 nos tempos 0, 1, 2', 'Measurements 5, 7, 12 at times 0, 1, 2'),
    passos: [
      B('As somas: $n = 3$, tempos somam 3, quadrados dos tempos somam 5, medidas somam 24, produtos somam $0 + 7 + 24 = 31$.', 'The sums: $n = 3$, times add to 3, squared times add to 5, measurements add to 24, products add to $0 + 7 + 24 = 31$.'),
      B('Sistema: $5a + 3b = 31$ e $3a + 3b = 24$. Subtraindo, $2a = 7$, então $a = 3.5$ e $b = 4.5$.', 'System: $5a + 3b = 31$ and $3a + 3b = 24$. Subtracting, $2a = 7$, so $a = 3.5$ and $b = 4.5$.'),
      B('Previsões: 4.5, 8, 11.5. Resíduos: $0.5, -1, 0.5$. Eles sempre somam zero quando a reta tem o termo $b$.', 'Predictions: 4.5, 8, 11.5. Residuals: $0.5, -1, 0.5$. They always add to zero when the line has the term $b$.'),
      B('Mais, menos, mais: parece um arco, mas com três medidas não dá para afirmar. As diferenças são 2 e 5: eu pediria mais dados antes de trocar de lei.', 'Plus, minus, plus: it looks like an arc, but three measurements are not enough to claim it. The differences are 2 and 5: I would ask for more data before changing the law.'),
    ],
  },
  exercicios: [
    {
      id: 'reta', dados,
      titulo: B('A melhor reta', 'The best line'),
      pedido: () => B('Comece pelo modelo mais simples. Monte as equações normais das suas seis medidas e resolva. Guarde pelo menos três casas em $a$ e uma em $b$.', 'Start with the simplest model. Set up the normal equations for your six measurements and solve them. Keep at least three decimals in $a$ and one in $b$.'),
      tabela,
      figura: (p, v) => ({ ...quadro(p, Number.isFinite(v.a) && Number.isFinite(v.b) ? [{ k: 'curva', f: t => v.a * t + v.b, cor: 'ouro' }] : []), desc: B('As seis medidas e a reta com os valores que você escrever.', 'The six measurements and the line with the values you write.') }),
      campos: p => [{ id: 'N', t: 'mat', l: 2, k: 3, div: 2, rot: B('Equações normais', 'Normal equations') }, { id: 'a', t: 'num', tol: tolA(p), rot: B('$a$ (L/h por hora)', '$a$ (L/h per hour)') }, { id: 'b', t: 'num', tol: tolB(p), rot: B('$b$ (L/h)', '$b$ (L/h)') }],
      certo: p => { const q = ajuste(T, p.y); return { N: [q.sxx, q.sx, q.sxy, q.sx, q.n, q.sy], a: red(q.a, 4), b: red(q.b, 3) }; },
      erros: p => { const q = ajuste(T, p.y); return [
        { c: 'N', v: [q.sx * q.sx, q.sx, q.sxy, q.sx, q.n, q.sy], fb: B('Na primeira entrada, eleve cada tempo ao quadrado e **depois** some. A soma ao quadrado é outra coisa.', 'In the first entry, square each time and **then** add. The square of the sum is something else.') },
        { c: 'N', v: [q.sxx, q.sx, q.sx * q.sy, q.sx, q.n, q.sy], fb: B('A entrada do lado direito é a soma dos produtos $t y$, medida por medida, e não o produto das somas.', 'The right-hand entry is the sum of the products $t y$, measurement by measurement, not the product of the sums.') },
        ...(Math.abs((p.y[5] - p.y[0]) / 10 - q.a) < 1.2 * tolA(p) ? [] : [{ c: 'a', v: red((p.y[5] - p.y[0]) / 10, 4), fb: B('Essa é a inclinação entre a primeira e a última medida. As outras quatro também têm voto.', 'That is the slope between the first and last measurements. The other four get a vote too.') }]),
        ...(Math.abs(p.y[0] - q.b) < 1.2 * tolB(p) ? [] : [{ c: 'b', v: p.y[0], fb: B('Esse é o valor medido na hora zero. A reta não precisa passar por ele.', 'That is the value measured at hour zero. The line does not have to go through it.') }]),
      ]; },
      dicas: p => { const q = ajuste(T, p.y); return [
        B('São cinco somas: tempos, quadrados dos tempos, medidas, produtos $t y$ e a quantidade de medidas.', 'There are five sums: times, squared times, measurements, products $t y$ and the number of measurements.'),
        B(`Os tempos somam ${q.sx} e os quadrados somam ${q.sxx}. As medidas somam ${q.sy}.`, `The times add to ${q.sx} and their squares to ${q.sxx}. The measurements add to ${q.sy}.`),
        B(`$${q.sxx}a + ${q.sx}b = ${q.sxy}$ e $${q.sx}a + ${q.n}b = ${q.sy}$. Some à primeira a segunda vezes $-${q.sx}/${q.n}$.`, `$${q.sxx}a + ${q.sx}b = ${q.sxy}$ and $${q.sx}a + ${q.n}b = ${q.sy}$. Add the second times $-${q.sx}/${q.n}$ to the first.`),
      ]; },
      concluir: () => B('Existe uma melhor reta para quaisquer seis pontos. Falta a pergunta que importa: uma **reta** é o modelo certo?', 'There is a best line for any six points. The question that matters is still open: is a **line** the right model?'),
    },
    {
      id: 'residuos', dados,
      titulo: B('O que a reta não explica', 'What the line does not explain'),
      pedido: p => { const q = ajuste(T, p.y); return B(`A melhor reta é $y = ${red(q.a, 3)}t + ${red(q.b, 1)}$. Calcule os seis resíduos com uma casa decimal, medido menos previsto. O que eles dizem sobre o modelo?`, `The best line is $y = ${red(q.a, 3)}t + ${red(q.b, 1)}$. Compute the six residuals to one decimal, measured minus predicted. What do they say about the model?`); },
      tabela,
      figura: (p, v) => { const e = v.e?.length === 6 && v.e.every(Number.isFinite) ? v.e : null, M = Math.max(...residuos(p).map(Math.abs)) * 1.6; return { x: [-1, 11], y: [-M, M], desc: B('Os resíduos que você calculou, ao longo do tempo.', 'The residuals you computed, over time.'), rotX: 'h', itens: e ? e.flatMap((z, i) => [{ k: 'seg', a: [T[i], 0], b: [T[i], z], cor: 'mar' }, { k: 'ponto', p: [T[i], z], cor: 'ouro' }]) : [] }; },
      campos: [{ id: 'e', t: 'vet', n: 6, tol: .16, rot: B('Resíduos, na ordem das horas', 'Residuals, in order of hours') }, { id: 'o', t: 'op', rot: B('Leitura', 'Reading'), ops: [['reta', B('Trocam de sinal sem ordem: a reta serve, e o resto é ruído do medidor.', 'Signs change in no order: the line works, and the rest is gauge noise.')], ['arco', B('Formam um arco: a lei não é uma reta, e um ajuste melhor não resolve.', 'They form an arc: the law is not a line, and a better fit will not help.')], ['zero', B('Somam zero: isso prova que a reta é a lei certa para a vazão.', 'They add to zero: this proves that the line is the right law for the flow.')]] }],
      certo: p => { const q = ajuste(T, p.y), a = red(q.a, 3), b = red(q.b, 1); return { e: p.y.map((v, i) => red(v - a * T[i] - b, 1)), o: p.tipo === 'reta' ? 'reta' : 'arco' }; },
      erros: p => [
        { c: 'e', v: residuos(p).map(x => red(-x, 1)), fb: B('Os sinais estão trocados: é medido menos previsto. Positivo quer dizer que a medida ficou acima da reta.', 'The signs are flipped: it is measured minus predicted. Positive means the measurement lies above the line.') },
        { c: 'o', v: 'zero', fb: B('A soma dos resíduos é zero para **qualquer** conjunto de dados, porque o ajuste força isso. Olhe a ordem dos sinais.', 'The residuals add to zero for **any** data set, because the fit forces it. Look at the order of the signs.') },
        { c: 'o', v: p.tipo === 'reta' ? 'arco' : 'reta', fb: p.tipo === 'reta' ? B('Num arco os sinais iguais ficam juntos: as pontas de um lado e o meio do outro. Os seus se alternam.', 'In an arc equal signs stay together: the ends on one side and the middle on the other. Yours alternate.') : B('Leia os sinais em ordem: as duas pontas estão acima da reta e o meio está todo abaixo. Ruído não se organiza assim.', 'Read the signs in order: both ends lie above the line and the whole middle lies below. Noise does not organise itself like that.') },
      ],
      dicas: p => { const q = ajuste(T, p.y), a = red(q.a, 3), b = red(q.b, 1); return [
        B('Para cada hora, calcule a previsão da reta e subtraia da medida.', 'For each hour, compute the line’s prediction and subtract it from the measurement.'),
        B(`Na hora 0, a previsão é ${b} e a medida é ${p.y[0]}: resíduo ${red(p.y[0] - b, 1)}. Na hora 2, a previsão é ${red(2 * a + b, 1)}.`, `At hour 0, the prediction is ${b} and the measurement is ${p.y[0]}: residual ${red(p.y[0] - b, 1)}. At hour 2, the prediction is ${red(2 * a + b, 1)}.`),
        B('Escreva só os sinais, em fila. Eles se misturam ou formam blocos?', 'Write down only the signs, in a row. Do they mix or form blocks?'),
      ]; },
      concluir: p => p.tipo === 'reta' ? B('A reta passou no teste. Ela ainda pode falhar fora das dez horas medidas, e isso precisa entrar no relatório.', 'The line passed the test. It may still fail beyond the ten measured hours, and that belongs in the report.') : B('A reta reprovou. Mesmo com o menor erro possível entre as retas, ela erra sempre do mesmo jeito, e nas próximas horas vai errar cada vez mais.', 'The line failed. Even with the smallest possible error among lines, it always misses the same way, and in the coming hours it will miss more and more.'),
    },
    {
      id: 'descida',
      titulo: B('O mesmo vale, a passos', 'The same valley, step by step'),
      gerar: r => ({ y: [r.int(2, 9), r.int(8, 16), r.int(14, 25)], a: r.int(0, 4), b: r.int(4, 12), n: r.um([.1, .2, .15]) }),
      vale: p => { const e = p.y.map((v, i) => p.a * (i - 1) + p.b - v), g = [2 * (e[2] - e[0]), 2 * soma(e)]; return g[0] && g[1] && g[0] !== g[1] && Math.abs(g[0]) !== Math.abs(g[1]) && p.y[0] !== p.y[1]; },
      pedido: p => B(`Com um milhão de medidas ninguém monta o sistema: desce-se o vale. Treine com três, já centradas nos tempos $-1$, 0 e 1: ${p.y.join(', ')}. Parta de $a = ${p.a}$ e $b = ${p.b}$. Calcule as derivadas parciais de $S(a, b) = soma(; ; (a t + b - y)^2)$ nesse ponto, o ponto depois de um passo com $η = ${p.n}$, e o intervalo de $η > 0$ em que a descida converge.`, `With a million measurements nobody sets up the system: they walk down the valley. Practise with three, already centred at times $-1$, 0 and 1: ${p.y.join(', ')}. Start at $a = ${p.a}$ and $b = ${p.b}$. Find the partial derivatives of $S(a, b) = soma(; ; (a t + b - y)^2)$ at that point, the point after one step with $η = ${p.n}$, and the interval of $η > 0$ for which the descent converges.`),
      campos: [{ id: 'g', t: 'vet', n: 2, rot: B('$(S_a, S_b)$', '$(S_a, S_b)$') }, { id: 'q', t: 'vet', n: 2, rot: B('Novo $(a, b)$', 'New $(a, b)$') }, { id: 'i', t: 'int', rot: B('$η$ que converge', '$η$ that converges') }],
      certo: p => { const e = p.y.map((v, i) => p.a * (i - 1) + p.b - v), g = [2 * (e[2] - e[0]), 2 * soma(e)]; return { g, q: [red(p.a - p.n * g[0]), red(p.b - p.n * g[1])], i: ']0; 1/3[' }; },
      erros: p => { const e = p.y.map((v, i) => p.a * (i - 1) + p.b - v), g = [2 * (e[2] - e[0]), 2 * soma(e)]; return [
        { c: 'g', v: g.map(x => x / 2), fb: B('Falta o 2 que desce do quadrado, pela regra da cadeia.', 'The 2 that comes down from the square, by the chain rule, is missing.') },
        { c: 'g', v: [g[1], g[1]], fb: B('Ao derivar em $a$, a regra da cadeia traz o $t$ de cada medida para fora do quadrado.', 'When differentiating in $a$, the chain rule brings the $t$ of each measurement out of the square.') },
        { c: 'q', v: [red(p.a + p.n * g[0]), red(p.b + p.n * g[1])], fb: B('Você somou o gradiente e subiu o vale.', 'You added the gradient and climbed the valley.') },
        { c: 'i', v: ']0; 1/2[', fb: B('Esse é o limite da direção $a$. A direção $b$ é mais íngreme, com segunda derivada 6.', 'That is the limit for the $a$ direction. The $b$ direction is steeper, with second derivative 6.') },
      ]; },
      dicas: p => { const e = p.y.map((v, i) => p.a * (i - 1) + p.b - v); return [
        B('Cadeia: a derivada de $(a t + b - y)^2$ em $a$ é $2(a t + b - y) t$, e em $b$ é $2(a t + b - y)$.', 'Chain rule: the derivative of $(a t + b - y)^2$ in $a$ is $2(a t + b - y) t$, and in $b$ it is $2(a t + b - y)$.'),
        B(`Os erros previsto menos medido são ${e.join(', ')}. Multiplique cada um por $t$ (ou por 1), some e dobre.`, `The errors, predicted minus measured, are ${e.join(', ')}. Multiply each by $t$ (or by 1), add and double.`),
        B('As segundas derivadas são $2*(1 + 0 + 1) = 4$ em $a$ e $2*3 = 6$ em $b$, sem termo cruzado. O limite é 2 dividido pela maior.', 'The second derivatives are $2*(1 + 0 + 1) = 4$ in $a$ and $2*3 = 6$ in $b$, with no cross term. The limit is 2 divided by the larger.'),
      ]; },
      concluir: () => B('Centrar os tempos fez o termo cruzado sumir e deixou o vale quase redondo. Com as horas originais, de 0 a 10, uma direção seria dezenas de vezes mais íngreme que a outra.', 'Centring the times made the cross term vanish and left the valley almost round. With the original hours, from 0 to 10, one direction would be dozens of times steeper than the other.'),
    },
    {
      id: 'modelo', dados,
      titulo: B('O seu modelo', 'Your model'),
      pedido: p => B(`Agora é com você. Escreva um modelo $f(t)$ para a vazão, da forma que quiser. Ele será testado nas suas medidas e em horas que você não viu. Com o **seu** modelo, responda ao comandante: em que hora a vazão chega a ${p.L} L/h? Entre que horas isso acontece se o modelo puder errar 5% para mais ou para menos? E quantos litros entram da hora 0 até essa hora?`, `Now it is up to you. Write a model $f(t)$ for the flow, in any form you like. It will be tested on your measurements and at hours you have not seen. With **your** model, answer the commander: at what hour does the flow reach ${p.L} L/h? Between which hours does it happen if the model may be off by 5% either way? And how many litres come in from hour 0 to that hour?`),
      tabela,
      figura: (p, v) => ({ ...quadro(p, [{ k: 'seg', a: [0, p.L], b: [17, p.L], cor: 'mar' }, ...(v.f ? [{ k: 'curva', arv: v.f, vars: 't', cor: 'ouro' }] : [])], 1.25, 17), desc: B(`As medidas, o seu modelo e a linha do limite, ${p.L} litros por hora.`, `The measurements, your model and the limit line, ${p.L} litres per hour.`) }),
      campos: [{ id: 'f', t: 'expr', vars: ['t'], dominio: { t: [0, 12] }, rot: B('$f(t)$ em L/h', '$f(t)$ in L/h') }, { id: 'T', t: 'num', rot: B('Hora do limite', 'Hour of the limit') }, { id: 'I', t: 'int', rot: B('Intervalo de horas com 5% de margem', 'Interval of hours with a 5% margin') }, { id: 'V', t: 'num', rot: B('Litros até lá', 'Litres by then') }],
      livres: ['f', 'T', 'I', 'V'],
      certo: p => { const f = lei(p), t = instante(p), q = c => instante({ ...p, L: p.L * c }), l = [q(1 / 1.05), q(1 / .95)].sort((a, b) => a - b); return { f: p.tipo === 'reta' ? `${p.A}+${p.k}t` : p.tipo === 'quad' ? `${p.A}+${p.k}t^2` : `${p.A}*e^(-${p.k}t)`, T: red(t, 3), I: `[${red(l[0], 3)}; ${red(l[1], 3)}]`, V: red(integra(f, 0, t), 1) }; },
      falha: p => { const q = ajuste(T, p.y); return [{ f: String(p.y[0]) }, { f: '100+20t+3t^2' }, { T: '10' }, { V: '1' }, ...(p.tipo === 'reta' ? [] : [{ f: `${red(q.a, 3)}t+(${red(q.b, 1)})` }])]; },
      conferir: (p, v, U) => {
        const f = t => U.avaliar(v.f, { t }), ver = lei(p);
        const pior = T.map((t, i) => [t, (f(t) - p.y[i]) / p.y[i], p.y[i]]).reduce((a, b) => (!(Math.abs(b[1]) <= Math.abs(a[1])) ? b : a));
        if (!Number.isFinite(pior[1])) return { c: 'f', fb: B(`Na hora ${pior[0]} o seu modelo não dá um número. Há divisão por zero ou raiz de negativo?`, `At hour ${pior[0]} your model does not give a number. Is there a division by zero or the root of a negative?`) };
        if (Math.abs(pior[1]) > .045) return { c: 'f', fb: B(`O pior erro é na hora ${pior[0]}: o modelo dá ${red(f(pior[0]), 1)} e a medida é ${pior[2]}, ${red(Math.abs(pior[1]) * 100, 1)}% ${pior[1] > 0 ? 'acima' : 'abaixo'}. Compare diferenças e razões entre medidas vizinhas antes de escolher a forma.`, `The worst error is at hour ${pior[0]}: the model gives ${red(f(pior[0]), 1)} and the measurement is ${pior[2]}, ${red(Math.abs(pior[1]) * 100, 1)}% ${pior[1] > 0 ? 'above' : 'below'}. Compare differences and ratios between neighbouring measurements before choosing the shape.`) };
        const novo = [1, 3.7, 7.3, 9, 11.5, 13].find(t => Math.abs(f(t) - ver(t)) > .07 * ver(t));
        if (novo !== undefined) return { c: 'f', fb: B(`Nas suas medidas ele vai bem, mas numa hora nova, ${novo}, erra ${red(Math.abs(f(novo) - ver(novo)) / ver(novo) * 100, 0)}%. Isso é decorar a tabela. Procure uma lei mais simples.`, `It does well on your measurements, but at a new hour, ${novo}, it is off by ${red(Math.abs(f(novo) - ver(novo)) / ver(novo) * 100, 0)}%. That is memorising the table. Look for a simpler law.`) };
        if (!(v.T > 0) || Math.abs(f(v.T) - p.L) > .01 * p.L) return { c: 'T', fb: B(`Na hora ${red(v.T, 2)} o seu modelo dá ${red(f(v.T), 1)} L/h, e o limite é ${p.L}. Resolva $f(t) = ${p.L}$.`, `At hour ${red(v.T, 2)} your model gives ${red(f(v.T), 1)} L/h, and the limit is ${p.L}. Solve $f(t) = ${p.L}$.`) };
        const I = v.I[0], alvo = [p.L / 1.05, p.L / .95], serve = (t, L) => Math.abs(f(t) - L) < .012 * L;
        const outro = [.95 * p.L, 1.05 * p.L];
        const bate = I && v.I.length === 1 && [alvo, outro].some(q => (serve(I.a, q[0]) && serve(I.b, q[1])) || (serve(I.a, q[1]) && serve(I.b, q[0])));
        if (!bate) return { c: 'I', fb: !I || !Number.isFinite(I.a) || !Number.isFinite(I.b) ? B('O intervalo precisa de duas horas finitas.', 'The interval needs two finite hours.') : B(`Nas pontas do seu intervalo o modelo dá ${red(f(I.a), 1)} e ${red(f(I.b), 1)} L/h. Com 5% de erro, a vazão real chega a ${p.L} quando o modelo marca ${p.L} dividido por 1.05 ou por 0.95. Os 5% são na vazão, não na hora.`, `At the ends of your interval the model gives ${red(f(I.a), 1)} and ${red(f(I.b), 1)} L/h. With a 5% error, the real flow reaches ${p.L} when the model reads ${p.L} divided by 1.05 or by 0.95. The 5% applies to the flow, not to the hour.`) };
        const V = integra(f, 0, v.T);
        return Math.abs(v.V - V) <= .012 * V ? null : { c: 'V', fb: U.pertoDe(v.V, f(v.T) * v.T, .01) ? B('Isso supõe a vazão final o tempo todo. Ela mudou desde a hora 0: integre o seu modelo.', 'That assumes the final flow all along. It has changed since hour 0: integrate your model.') : B('O total é a área sob o seu modelo, de 0 até a hora do limite. Ache uma primitiva, derive para conferir e subtraia o valor em 0.', 'The total is the area under your model, from 0 to the hour of the limit. Find an antiderivative, differentiate to check, and subtract its value at 0.') };
      },
      dicas: p => { const d = p.y.slice(1).map((v, i) => v - p.y[i]), q = p.y.slice(1).map((v, i) => red(v / p.y[i], 3)); return [
        B(`Diferenças entre medidas vizinhas: ${d.join(', ')}. Razões: ${q.join(', ')}. Qual das listas tem um padrão simples?`, `Differences between neighbouring measurements: ${d.join(', ')}. Ratios: ${q.join(', ')}. Which list has a simple pattern?`),
        p.tipo === 'reta' ? B('As diferenças são quase constantes: a reta que você já ajustou é uma boa candidata.', 'The differences are nearly constant: the line you already fitted is a good candidate.') : p.tipo === 'quad' ? B('As diferenças crescem num ritmo quase constante: tente $A + k t^2$, com $A$ perto da medida da hora 0.', 'The differences grow at a nearly constant rate: try $A + k t^2$, with $A$ near the measurement at hour 0.') : B('As razões são quase constantes: tente $A e^(-k t)$, com $A$ perto da medida da hora 0. O logaritmo acha o $k$.', 'The ratios are nearly constant: try $A e^(-k t)$, with $A$ near the measurement at hour 0. The logarithm finds $k$.'),
        p.tipo === 'reta' ? B(`Hora do limite: isole $t$ em $a t + b = ${p.L}$. Para os litros, a primitiva é $a t^2/2 + b t$.`, `Hour of the limit: isolate $t$ in $a t + b = ${p.L}$. For the litres, the antiderivative is $a t^2/2 + b t$.`) : p.tipo === 'quad' ? B(`Use a hora 10: $k = (${p.y[5]} - A)/100$. Depois $t = sqrt((${p.L} - A)/k)$, e a primitiva é $A t + k t^3/3$.`, `Use hour 10: $k = (${p.y[5]} - A)/100$. Then $t = sqrt((${p.L} - A)/k)$, and the antiderivative is $A t + k t^3/3$.`) : B(`Use a hora 10: $k = ln(A/${p.y[5]})/10$. Depois $t = ln(A/${p.L})/k$, e o total é $(A/k)(1 - e^(-k t))$.`, `Use hour 10: $k = ln(A/${p.y[5]})/10$. Then $t = ln(A/${p.L})/k$, and the total is $(A/k)(1 - e^(-k t))$.`),
      ]; },
      concluir: () => B('O modelo previu horas que você não viu, e a resposta saiu com margem. Um número sem margem é só metade da resposta.', 'The model predicted hours you had not seen, and the answer came with a margin. A number without a margin is only half an answer.'),
    },
    {
      id: 'defesa', dados, tipo: 'relatorio',
      titulo: B('Defenda o modelo', 'Defend the model'),
      pedido: () => B('Escreva o relatório do comandante, com as suas palavras e os seus números. O jogo confere três coisas: os números que você cita, um tamanho mínimo e duas perguntas sobre o argumento. **Ele não lê nem julga o texto.** Quem avalia o argumento é você, com a lista de critérios no fim, ou alguém a quem você mostrar.', 'Write the commander’s report, in your own words and with your own numbers. The game checks three things: the numbers you quote, a minimum length and two questions about the argument. **It does not read or judge the text.** The argument is assessed by you, with the list of criteria at the end, or by someone you show it to.'),
      tabela,
      campos: [
        { id: 'lei', t: 'area', rot: B('Que lei você escolheu e que medidas mostram que ela serve?', 'Which law did you choose, and which measurements show that it works?'), ajuda: B('Cite pelo menos duas medidas da tabela.', 'Quote at least two measurements from the table.'), exige: (p, ns) => (p.y.filter(v => ns.includes(v)).length >= 2 ? null : B('Cite pelo menos duas vazões da sua tabela, com o número exato. Sem elas, quem lê não tem como conferir.', 'Quote at least two flows from your table, with the exact number. Without them, the reader cannot check.')) },
        { id: 'ordem', t: 'area', rot: B('O que o comandante deve esperar, e com que margem?', 'What should the commander expect, and with what margin?'), ajuda: B('Diga o limite, a hora prevista e a margem.', 'State the limit, the predicted hour and the margin.'), exige: (p, ns) => (!ns.includes(p.L) ? B(`Diga de que limite está falando: ${p.L} L/h.`, `Say which limit you mean: ${p.L} L/h.`) : !temPerto(ns, instante(p), .05) ? B('A hora prevista não está no texto, ou não bate com os seus dados. Volte ao exercício anterior e copie o número.', 'The predicted hour is not in the text, or does not match your data. Go back to the previous exercise and copy the number.') : !temMargem(p, ns) ? B('Falta a margem, ou ela não bate com o seu modelo. Diga entre que horas isso pode acontecer, com os dois números do exercício anterior.', 'The margin is missing, or it does not match your model. Say between which hours it can happen, with the two numbers from the previous exercise.') : null) },
        { id: 'falha', t: 'area', rot: B('Quando este modelo deixa de valer?', 'When does this model stop working?'), ajuda: B('Pense no que foi medido e no que foi suposto. Cite a última hora medida.', 'Think about what was measured and what was assumed. Quote the last measured hour.'), exige: (p, ns) => (ns.includes(10) ? null : B('As medidas param na hora 10, e a previsão vai além dela. Diga isso, com o número.', 'The measurements stop at hour 10, and the prediction goes beyond it. Say so, with the number.')) },
        { id: 'sustenta', t: 'op', rot: B('Conferência 1: qual observação sobre as suas seis medidas sustenta a lei que você defendeu?', 'Check 1: which observation about your six measurements supports the law you defended?'), ops: [
          ['reta', B('A vazão muda quase a mesma quantidade de litros por hora a cada duas horas.', 'The flow changes by almost the same number of litres per hour every two hours.')],
          ['quad', B('A mudança da vazão aumenta de um intervalo para o outro, num ritmo quase constante.', 'The change in the flow grows from one interval to the next, at a nearly constant rate.')],
          ['exp', B('A vazão é multiplicada por quase o mesmo fator a cada duas horas, e o fator é menor que 1.', 'The flow is multiplied by almost the same factor every two hours, and the factor is below 1.')],
          ['zero', B('Os resíduos da melhor reta somam zero, e por isso a lei escolhida está demonstrada.', 'The residuals of the best line add to zero, and so the chosen law has been demonstrated.')]] },
        { id: 'falhou', t: 'op', rot: B('Conferência 2: uma medida nova, na hora 12, cai bem fora dos 5% do seu modelo. O que o relatório precisa dizer?', 'Check 2: a new measurement, at hour 12, falls well outside the 5% of your model. What must the report say?'), ops: [
          ['rever', B('Que o modelo falhou ali: confira o medidor e refaça a previsão com a medida nova.', 'That the model failed there: check the gauge and redo the prediction with the new measurement.')],
          ['alarga', B('Que a margem agora é maior, do tamanho certo para a medida nova caber dentro dela.', 'That the margin is now wider, just enough for the new measurement to fit inside it.')],
          ['ignora', B('Que a medida nova foi descartada, porque as seis primeiras já confirmaram a lei.', 'That the new measurement was discarded, because the first six had already confirmed the law.')]] },
      ],
      // o que só uma pessoa consegue julgar: aparece como lista para marcar, e nada aqui trava a missão
      criterios: [
        B('A resposta ao comandante (hora e margem) aparece antes das contas.', 'The answer to the commander (hour and margin) comes before the calculations.'),
        B('Digo qual lei escolhi e por que as outras duas não servem para as minhas medidas.', 'I say which law I chose and why the other two do not fit my measurements.'),
        B('Cada afirmação sobre os dados vem com o número que a sustenta e a unidade dele.', 'Every claim about the data comes with the number that supports it, and its unit.'),
        B('Separo o que foi medido (até a hora 10) do que é previsão.', 'I separate what was measured (up to hour 10) from what is predicted.'),
        B('Conto uma suposição que, se falhar, muda a resposta, e digo como eu perceberia.', 'I state an assumption that would change the answer if it failed, and how I would notice.'),
        B('Quem não viu as contas entende o texto e sabe o que fazer com ele.', 'Someone who has not seen the calculations understands the text and knows what to do with it.'),
      ],
      erros: p => [
        ...(p.tipo === 'reta' ? [] : [{ c: 'sustenta', v: 'reta', fb: B('Calcule as cinco diferenças entre medidas vizinhas: elas não são parecidas entre si.', 'Work out the five differences between neighbouring measurements: they are not alike.') }]),
        ...(p.tipo === 'quad' ? [] : [{ c: 'sustenta', v: 'quad', fb: B('Calcule as cinco diferenças e veja se cada uma é maior que a anterior, em tamanho. Aqui isso não acontece.', 'Work out the five differences and see whether each is larger than the one before, in size. Here that does not happen.') }]),
        ...(p.tipo === 'exp' ? [] : [{ c: 'sustenta', v: 'exp', fb: B('Divida cada medida pela anterior: aqui a vazão sobe, então o fator passa de 1.', 'Divide each measurement by the one before: here the flow rises, so the factor is above 1.') }]),
        { c: 'sustenta', v: 'zero', fb: B('Os resíduos da melhor reta somam zero com quaisquer medidas. Isso não separa uma lei da outra, e medidas nunca demonstram uma lei.', 'The residuals of the best line add to zero for any measurements. That does not tell one law from another, and measurements never demonstrate a law.') },
        { c: 'falhou', v: 'alarga', fb: B('Uma margem que cresce até caber qualquer medida nunca pode estar errada, e por isso não informa nada.', 'A margin that grows until any measurement fits can never be wrong, and so it tells nothing.') },
        { c: 'falhou', v: 'ignora', fb: B('Seis medidas não confirmam uma lei fora do trecho medido. Justamente a medida nova testa a previsão.', 'Six measurements do not confirm a law outside the measured range. The new measurement is exactly what tests the prediction.') },
      ],
      certo: p => { const t = red(instante(p), 1), l = [1 / 1.05, 1 / .95].map(c => red(instante({ ...p, L: p.L * c }), 1)).sort((a, b) => a - b); return {
        lei: `Comparei as medidas vizinhas e escolhi a forma mais simples que reproduz a vazão inicial de ${p.y[0]} litros por hora e a final de ${p.y[5]}, sem formar arco nos resíduos.`,
        ordem: `A vazão deve chegar ao limite de ${p.L} litros por hora perto da hora ${t}. Como o modelo pode errar cinco por cento, isso pode acontecer entre ${l[0]} e ${l[1]} horas depois do começo.`,
        falha: 'As medidas terminam na hora 10 e a previsão passa dela. Se o furo aumentar, a bomba falhar ou a pressão mudar, a lei deixa de valer e preciso medir novamente.',
        sustenta: p.tipo, falhou: 'rever',
      }; },
      falha: p => [{ lei: 'ok' }, { ordem: 'A vazão vai chegar ao limite em algum momento futuro que não sei dizer qual seria exatamente agora, comandante.' }, { ordem: `O limite de ${p.L} litros por hora deve chegar na hora ${red(instante(p), 1)}, medido em 2, 4 e 6 horas, com alguma margem que ainda não calculei direito.` }],
      dicas: p => [
        B('Escreva como se o leitor não tivesse visto as contas. Que números ele precisa para confiar em você?', 'Write as if the reader had not seen the calculations. Which numbers do they need to trust you?'),
        B('Primeiro a resposta, depois a margem, depois o motivo.', 'First the answer, then the margin, then the reason.'),
        B(`Um começo: “A vazão chega a ${p.L} L/h perto da hora …, entre … e …. A previsão passa da última medida, na hora 10, então…”.`, `A start: “The flow reaches ${p.L} L/h near hour …, between … and …. The prediction goes beyond the last measurement, at hour 10, so…”.`),
      ],
      concluir: () => B('Os números e as duas perguntas estão certos. Se o texto convence é outra questão, e o jogo não sabe responder: releia com a lista de critérios ou mostre a alguém. Você pode reescrever quando quiser.', 'The numbers and the two questions are right. Whether the text convinces is another matter, and the game cannot tell: reread it with the list of criteria or show it to someone. You can rewrite it whenever you like.'),
    },
  ],
  fecho: {
    limites: B('Seis medidas não provam uma lei. Outra curva pode passar perto dos mesmos pontos e discordar depois da hora 10. Mais dados, e dados mais adiante, valem mais que uma fórmula bonita.', 'Six measurements do not prove a law. Another curve may pass near the same points and disagree after hour 10. More data, and data further ahead, is worth more than a pretty formula.'),
    trabalho: B('Este é o ciclo de quem faz modelos: o mais simples primeiro, resíduos, outra forma, teste em dados novos, margem e limites. Para comparar modelos com muitos dados, siga para o Raccoon.ml; para testar hipóteses, para o Finch.stat.', 'This is the modelling cycle: simplest first, residuals, another shape, a test on new data, margin and limits. To compare models on lots of data, head to Raccoon.ml; to test hypotheses, to Finch.stat.'),
  },
};
