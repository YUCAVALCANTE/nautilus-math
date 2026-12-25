import { B, r as red } from './_base.js';

const pc = v => red(v * 100, 4);
const post = (p, s, f) => s * p / (s * p + f * (1 - p));
const colisao = (n, m) => { let q = 1; for (let i = 1; i < n; i++) q *= (m - i) / m; return 1 - q; };
const metade = m => { let n = 1; while (colisao(n, m) < .5) n++; return n; };

export default {
  id: 'av-bayes', estrato: 'acaso', mundo: 1, quem: 'nautilus', minutos: 45,
  titulo: B('Chance e evidência', 'Chance and evidence'),
  resumo: B('Probabilidade condicional, a regra de Bayes deduzida, valor esperado e a colisão provável.', 'Conditional probability, Bayes’ rule derived, expected value and the likely collision.'),
  caso: [
    B('Um duto submarino tem dez mil trechos. Um sensor passa por todos e apita quando desconfia de vazamento. Ele é bom: acerta quase sempre. Mesmo assim, a maioria dos apitos é alarme falso, e cada mergulho para conferir custa horas de navio.', 'An undersea pipeline has ten thousand segments. A sensor passes over all of them and beeps when it suspects a leak. It is good: it is almost always right. Even so, most beeps are false alarms, and every dive to check costs ship hours.'),
    B('Não há contradição, só uma conta que a intuição pula. Você vai fazê-la com números, transformá-la em fórmula e usá-la para decidir quando mergulhar.', 'There is no contradiction, only a calculation that intuition skips. You will do it with numbers, turn it into a formula and use it to decide when to dive.'),
  ],
  ideia: [
    B('**Probabilidade é medida de conjunto.** O total vale 1, eventos são partes dele, e vale a conta que você já usa em conjuntos: $P(E ∪ F) = P(E) + P(F) - P(E ∩ F)$.', '**Probability measures sets.** The whole is worth 1, events are parts of it, and the rule you already use for sets holds: $P(E ∪ F) = P(E) + P(F) - P(E ∩ F)$.'),
    B('**Condicionar é trocar o total.** Chame de $V$ os trechos com vazamento e de $A$ os que fazem o sensor apitar. Saber que ele apitou descarta todos os trechos em silêncio. O novo total é $A$, e a parte que interessa é $V ∩ A$: $$P(V | A) = P(V ∩ A)/P(A)$$', '**Conditioning means changing the whole.** Call $V$ the leaking segments and $A$ the ones that make the sensor beep. Knowing it beeped discards every silent segment. The new whole is $A$, and the part we care about is $V ∩ A$: $$P(V | A) = P(V ∩ A)/P(A)$$'),
    B('**A regra de Bayes sai daí.** A parte comum pode ser calculada pelo outro lado: $P(V ∩ A) = P(A | V) P(V)$. E o total de apitos vem de dois grupos, os vazamentos e os trechos bons: $$P(V | A) = (P(A | V) P(V))/(P(A | V) P(V) + P(A | B) P(B))$$ Aqui $B$ são os trechos bons, com $P(B) = 1 - P(V)$.', '**Bayes’ rule follows.** The common part can be computed from the other side: $P(V ∩ A) = P(A | V) P(V)$. And the total of beeps comes from two groups, the leaks and the good segments: $$P(V | A) = (P(A | V) P(V))/(P(A | V) P(V) + P(A | B) P(B))$$ Here $B$ is the good segments, with $P(B) = 1 - P(V)$.'),
    B('O **valor esperado** é a média ponderada pelas chances: some cada resultado vezes a sua probabilidade. Ele diz quanto uma decisão custa em média, quando repetida muitas vezes.', 'The **expected value** is the average weighted by the chances: add each outcome times its probability. It tells what a decision costs on average when repeated many times.'),
  ],
  exemplo: {
    titulo: B('Dez mil trechos, 1% com vazamento', 'Ten thousand segments, 1% leaking'),
    passos: [
      B('Vazam 100 trechos e estão bons 9900. O sensor detecta 90% dos vazamentos e apita à toa em 5% dos bons.', '100 segments leak and 9900 are fine. The sensor detects 90% of leaks and beeps for nothing on 5% of the good ones.'),
      B('Apitos certos: $0.9*100 = 90$. Apitos falsos: $0.05*9900 = 495$.', 'Correct beeps: $0.9*100 = 90$. False beeps: $0.05*9900 = 495$.'),
      B('O sensor apitou, então o novo total é $90 + 495 = 585$.', 'The sensor beeped, so the new whole is $90 + 495 = 585$.'),
      B('$P(V | A) = 90/585 ≈ 0.154$. Só 15% dos apitos são vazamentos, porque o grupo bom é 99 vezes maior e 5% dele já são muitos trechos.', '$P(V | A) = 90/585 ≈ 0.154$. Only 15% of the beeps are leaks, because the good group is 99 times larger and 5% of it is already a lot of segments.'),
      B('Cuidado com a troca: $P(A | V) = 0.9$ responde outra pergunta, a chance de apitar quando há vazamento.', 'Beware of the swap: $P(A | V) = 0.9$ answers another question, the chance of a beep when there is a leak.'),
    ],
  },
  exercicios: [
    {
      id: 'tabela',
      titulo: B('Contar antes de dividir', 'Count before dividing'),
      gerar: r => ({ p: r.um([.02, .03, .04, .05, .08]), s: r.um([.8, .85, .9, .95]), f: r.um([.03, .04, .06, .08, .1]) }),
      pedido: p => B(`O duto tem 10 000 trechos e $${pc(p.p)}%$ deles vazam. O sensor detecta $${pc(p.s)}%$ dos vazamentos e apita à toa em $${pc(p.f)}%$ dos trechos bons. Preencha a tabela e calcule a chance de um apito ser vazamento.`, `The pipeline has 10,000 segments and $${pc(p.p)}%$ of them leak. The sensor detects $${pc(p.s)}%$ of the leaks and beeps for nothing on $${pc(p.f)}%$ of the good segments. Fill in the table and find the chance that a beep is a leak.`),
      tabela: () => ({ cab: [B('Trechos', 'Segments'), B('Apitou', 'Beeped'), B('Silêncio', 'Silent')], linhas: [[B('Vazam', 'Leaking'), { campo: 'va' }, { campo: 'vs' }], [B('Bons', 'Good'), { campo: 'ba' }, { campo: 'bs' }]] }),
      campos: [
        { id: 'va', t: 'num', rot: B('Vazam e apitou', 'Leaking and beeped') }, { id: 'vs', t: 'num', rot: B('Vazam e silêncio', 'Leaking and silent') },
        { id: 'ba', t: 'num', rot: B('Bons e apitou', 'Good and beeped') }, { id: 'bs', t: 'num', rot: B('Bons e silêncio', 'Good and silent') },
        { id: 'q', t: 'num', rot: B('$P(V | A)$', '$P(V | A)$') },
      ],
      certo: p => { const v = red(1e4 * p.p), va = red(v * p.s), ba = red((1e4 - v) * p.f); return { va, vs: red(v - va), ba, bs: red(1e4 - v - ba), q: `${va}/${va + ba}` }; },
      erros: p => { const v = 1e4 * p.p, va = red(v * p.s), ba = red((1e4 - v) * p.f); return [
        { c: 'ba', v: red(1e4 * p.f), fb: B('A taxa de alarme falso vale só para os trechos bons, não para os dez mil.', 'The false alarm rate applies only to the good segments, not to all ten thousand.') },
        { c: 'q', v: p.s, fb: B('Essa é a chance de apitar quando há vazamento. A pergunta é a contrária: já apitou, qual a chance de haver vazamento? Olhe só a coluna “Apitou”.', 'That is the chance of a beep when there is a leak. The question goes the other way: it beeped, so what is the chance of a leak? Look only at the “Beeped” column.') },
        { c: 'q', v: `${va}/10000`, fb: B('Você dividiu pelos dez mil. Depois do apito, os trechos em silêncio saem da conta: o total novo é a coluna “Apitou”.', 'You divided by the ten thousand. After the beep, silent segments leave the picture: the new whole is the “Beeped” column.') },
        { c: 'q', v: `${va}/${ba}`, fb: B('Essa é a razão entre apitos certos e falsos. Para a chance, o de baixo precisa ter todos os apitos, os certos também.', 'That is the ratio of correct to false beeps. For the chance, the bottom must hold all the beeps, the correct ones included.') },
      ]; },
      dicas: p => [
        B('Comece separando os dez mil em dois grupos: os que vazam e os bons.', 'Start by splitting the ten thousand into two groups: leaking and good.'),
        B(`Vazam ${red(1e4 * p.p)} e estão bons ${red(1e4 * (1 - p.p))}. Aplique $${pc(p.s)}%$ ao primeiro grupo e $${pc(p.f)}%$ ao segundo.`, `${red(1e4 * p.p)} leak and ${red(1e4 * (1 - p.p))} are good. Apply $${pc(p.s)}%$ to the first group and $${pc(p.f)}%$ to the second.`),
        B('Some a coluna “Apitou”. A chance pedida é a parte dos que vazam dentro dessa soma.', 'Add up the “Beeped” column. The chance you need is the leaking share of that sum.'),
      ],
      concluir: p => B(`Dá cerca de $${pc(post(p.p, p.s, p.f)).toFixed(1)}%$, bem longe dos $${pc(p.s)}%$ do sensor. Quando o que se procura é raro, até um detector bom se perde no meio dos alarmes falsos.`, `That is about $${pc(post(p.p, p.s, p.f)).toFixed(1)}%$, far from the sensor’s $${pc(p.s)}%$. When what you seek is rare, even a good detector drowns in false alarms.`),
    },
    {
      id: 'formula',
      titulo: B('A regra em letras', 'The rule in letters'),
      gerar: r => ({ alvo: r.um(['apito', 'silencio']) }),
      pedido: p => p.alvo === 'apito'
        ? B('Escreva a chance de haver vazamento **depois de um apito** em função de $p$ (fração de trechos que vazam), $s$ (chance de detectar um vazamento) e $f$ (chance de alarme falso).', 'Write the chance of a leak **after a beep** in terms of $p$ (fraction of segments that leak), $s$ (chance of detecting a leak) and $f$ (false alarm chance).')
        : B('Escreva a chance de haver vazamento **depois de um silêncio** em função de $p$ (fração de trechos que vazam), $s$ (chance de detectar um vazamento) e $f$ (chance de alarme falso).', 'Write the chance of a leak **after silence** in terms of $p$ (fraction of segments that leak), $s$ (chance of detecting a leak) and $f$ (false alarm chance).'),
      campos: [{ id: 'q', t: 'expr', vars: ['p', 's', 'f'], dominio: { p: [.02, .9], s: [.1, .95], f: [.05, .8] }, rot: B('Chance de vazamento', 'Chance of a leak') }],
      certo: p => ({ q: p.alvo === 'apito' ? 's*p/(s*p+f*(1-p))' : '(1-s)*p/((1-s)*p+(1-f)*(1-p))' }),
      aceita: p => [{ q: p.alvo === 'apito' ? '1/(1+f(1-p)/(s p))' : '(p-s p)/(1-s p-f(1-p))' }],
      erros: p => p.alvo === 'apito' ? [
        { c: 'q', v: 's*p/(s*p+f)', fb: B('Os alarmes falsos vêm só dos trechos bons. Falta pesar $f$ pela fração deles.', 'False alarms come only from the good segments. $f$ still has to be weighted by their fraction.') },
        { c: 'q', v: 's*p', fb: B('Essa é a fração do duto que vaza **e** apita. Falta dividir por todos os apitos.', 'That is the fraction of the pipeline that leaks **and** beeps. Divide it by all the beeps.') },
        { c: 'q', v: 's*p/(s+f)', fb: B('No total de apitos, cada taxa precisa do peso do seu grupo: $p$ e $1 - p$.', 'In the total of beeps, each rate needs the weight of its group: $p$ and $1 - p$.') },
      ] : [
        { c: 'q', v: 's*p/(s*p+f*(1-p))', fb: B('Essa é a chance depois do **apito**. No silêncio, use o que o sensor deixa passar: $1 - s$ e $1 - f$.', 'That is the chance after a **beep**. In silence, use what the sensor lets through: $1 - s$ and $1 - f$.') },
        { c: 'q', v: '(1-s)*p', fb: B('Essa é a fração que vaza **e** fica em silêncio. Falta dividir por todos os silêncios.', 'That is the fraction that leaks **and** stays silent. Divide it by all the silences.') },
        { c: 'q', v: '(1-s)*p/((1-s)*p+(1-f))', fb: B('Os silêncios corretos vêm só dos trechos bons. Falta pesar $1 - f$ pela fração deles.', 'Correct silences come only from good segments. $1 - f$ still has to be weighted by their fraction.') },
      ],
      dicas: p => [
        B('Refaça a tabela do exercício anterior com letras no lugar dos números, num duto de tamanho 1.', 'Redo the table from the previous exercise with letters instead of numbers, on a pipeline of size 1.'),
        p.alvo === 'apito' ? B('Coluna do apito: vazam $s p$ e bons $f (1 - p)$.', 'Beep column: leaking $s p$ and good $f (1 - p)$.') : B('Coluna do silêncio: vazam $(1 - s) p$ e bons $(1 - f)(1 - p)$.', 'Silence column: leaking $(1 - s) p$ and good $(1 - f)(1 - p)$.'),
        B('Divida a parte dos que vazam pela soma da coluna inteira.', 'Divide the leaking part by the sum of the whole column.'),
      ],
      concluir: () => B('Você acabou de deduzir a regra de Bayes, sem decorar. No Finch.stat ela serve para comparar hipóteses com dados; aqui, para combinar evidências e decidir.', 'You have just derived Bayes’ rule without memorising it. Finch.stat uses it to compare hypotheses with data; here it combines evidence and drives a decision.'),
    },
    {
      id: 'dois-sensores',
      titulo: B('A segunda opinião', 'The second opinion'),
      gerar: r => ({ p: r.um([.01, .02, .04, .05]), s: r.um([.8, .9, .95]), f: r.um([.05, .1, .04]), s2: r.um([.7, .75, .85]), f2: r.um([.02, .08, .2]) }),
      pedido: p => B(`Vazam $${pc(p.p)}%$ dos trechos. O sensor 1 detecta $${pc(p.s)}%$ e dá $${pc(p.f)}%$ de alarme falso. O sensor 2 usa outro princípio: sabendo se o trecho vaza ou não, o que um faz não influi no outro. Ele detecta $${pc(p.s2)}%$ e dá $${pc(p.f2)}%$ de alarme falso. Qual a chance de vazamento depois do apito do 1? E se o 2 também apitar? E se o 1 apitar e o 2 ficar em silêncio?`, `$${pc(p.p)}%$ of segments leak. Sensor 1 detects $${pc(p.s)}%$ with $${pc(p.f)}%$ false alarms. Sensor 2 works on another principle: once we know whether the segment leaks, what one does has no bearing on the other. It detects $${pc(p.s2)}%$ and has $${pc(p.f2)}%$ false alarms. What is the chance of a leak after sensor 1 beeps? And if sensor 2 beeps too? And if 1 beeps and 2 stays silent?`),
      campos: [{ id: 'a', t: 'num', rot: B('Depois do primeiro apito', 'After the first beep') }, { id: 'b', t: 'num', rot: B('Os dois apitaram', 'Both beeped') }, { id: 'c', t: 'num', rot: B('O 1 apitou, o 2 não', '1 beeped, 2 did not') }],
      certo: p => { const q = post(p.p, p.s, p.f); return { a: `${p.s}*${p.p}/(${p.s}*${p.p}+${p.f}*${red(1 - p.p)})`, b: post(q, p.s2, p.f2), c: post(q, 1 - p.s2, 1 - p.f2) }; },
      vale: p => { const q = post(p.p, p.s, p.f), l = [q, post(q, p.s2, p.f2), post(p.p, p.s2, p.f2), post(q, 1 - p.s2, 1 - p.f2), 1 - (1 - q) * (1 - post(p.p, p.s2, p.f2))]; return l.every((x, i) => l.every((y, j) => i === j || Math.abs(x - y) > .02)); },
      erros: p => { const q = post(p.p, p.s, p.f); return [
        { c: 'a', v: p.s, fb: B('Essa é a chance de o sensor apitar num vazamento. Refaça como na tabela: vazamentos que apitam sobre todos os apitos.', 'That is the chance of the sensor beeping at a leak. Do it as in the table: leaks that beep over all beeps.') },
        { c: 'b', v: post(p.p, p.s2, p.f2), fb: B('Você recomeçou do zero e esqueceu o primeiro apito. A chance que saiu da primeira conta é o ponto de partida da segunda.', 'You started from scratch and forgot the first beep. The chance from the first calculation is the starting point of the second.') },
        { c: 'b', v: 1 - (1 - q) * (1 - post(p.p, p.s2, p.f2)), fb: B('As chances depois de cada apito não se juntam assim. Refaça a regra com o ponto de partida atualizado.', 'The chances after each beep do not combine like that. Apply the rule again with the updated starting point.') },
        { c: 'c', v: post(q, p.s2, p.f2), fb: B('Essa é a resposta para o caso em que os dois apitam. No silêncio, use $1 - s$ e $1 - f$ do sensor 2.', 'That is the answer for both beeping. For silence, use $1 - s$ and $1 - f$ of sensor 2.') },
      ]; },
      dicas: p => { const q = post(p.p, p.s, p.f); return [
        B('Depois do primeiro apito, a chance de vazamento mudou. O segundo sensor parte de qual número?', 'After the first beep, the chance of a leak changed. Which number does the second sensor start from?'),
        B(`O primeiro apito leva de $${p.p}$ para cerca de $${q.toFixed(4)}$. Use esse valor no lugar de $p$, sem arredondar.`, `The first beep takes $${p.p}$ to about $${q.toFixed(4)}$. Use that value in place of $p$, without rounding.`),
        B(`Um atalho: com a razão de chances $p/(1 - p)$, cada apito multiplica por $s/f$ e cada silêncio por $(1 - s)/(1 - f)$. Os dois apitos multiplicam por $${p.s}/${p.f} * ${p.s2}/${p.f2}$.`, `A shortcut: with the odds $p/(1 - p)$, each beep multiplies by $s/f$ and each silence by $(1 - s)/(1 - f)$. Two beeps multiply by $${p.s}/${p.f} * ${p.s2}/${p.f2}$.`),
      ]; },
      concluir: () => B('Encadear funciona porque, num trecho de mesmo estado, os erros são **independentes**. Dois sensores iguais, no mesmo barulho, erram juntos: o segundo apito não acrescentaria quase nada.', 'Chaining works because, for a segment in a given state, the errors are **independent**. Two identical sensors in the same noise fail together: the second beep would add almost nothing.'),
    },
    {
      id: 'decidir',
      titulo: B('Mergulhar ou esperar', 'Dive or wait'),
      gerar: r => { const C = r.um([4, 5, 6, 8, 10, 12]), L = C * r.um([5, 8, 10, 16, 20, 25]); return { C, L, p: r.um([.01, .02, .05]), s: r.um([.8, .9]), f: r.um([.05, .1]) }; },
      pedido: p => B(`Um mergulho custa ${p.C} horas de navio e, se houver vazamento, já resolve o problema. Um vazamento ignorado custa ${p.L} horas depois. Para que chances $p$ de vazamento mergulhar sai mais barato, em média, que esperar? Depois calcule o custo médio por trecho da política “mergulhar só quando o sensor apita”, com $${pc(p.p)}%$ de vazamentos, detecção de $${pc(p.s)}%$ e alarme falso de $${pc(p.f)}%$.`, `A dive costs ${p.C} ship hours and, if there is a leak, it fixes it. A leak that is ignored costs ${p.L} hours later. For which chances $p$ of a leak is diving cheaper, on average, than waiting? Then find the average cost per segment of the policy “dive only when the sensor beeps”, with $${pc(p.p)}%$ leaks, $${pc(p.s)}%$ detection and $${pc(p.f)}%$ false alarms.`),
      figura: p => ({ x: [0, 1], y: [0, p.L * .5], desc: B('Custo médio de mergulhar, constante, e de esperar, que cresce com a chance de vazamento.', 'Average cost of diving, constant, and of waiting, which grows with the chance of a leak.'), rotX: 'p', rotY: B('horas', 'hours'), itens: [{ k: 'curva', f: () => p.C, cor: 'ouro' }, { k: 'curva', f: x => p.L * x, cor: 'coral' }] }),
      campos: [{ id: 'i', t: 'int', rot: B('Mergulhar compensa para $p$ em', 'Diving pays off for $p$ in') }, { id: 'c', t: 'num', rot: B('Custo médio por trecho (horas)', 'Average cost per segment (hours)') }],
      certo: p => ({ i: `]${p.C / p.L}; 1]`, c: red((p.s * p.p + p.f * (1 - p.p)) * p.C + (1 - p.s) * p.p * p.L, 9) }),
      aceita: p => [{ i: `${p.C}/${p.L} < p ≤ 1` }, { i: `(${p.C}/${p.L}; 1]` }],
      erros: p => [
        { c: 'i', v: `[0; ${p.C / p.L}[`, fb: B('Esse é o lado em que esperar é mais barato. Teste $p = 1$: vazamento certo.', 'That is the side where waiting is cheaper. Test $p = 1$: a certain leak.') },
        { c: 'i', v: `]${p.C / p.L}; +∞[`, fb: B('O começo está certo. Só que uma probabilidade nunca passa de 1.', 'The start is right. But a probability never goes above 1.') },
        { c: 'c', v: red((p.s * p.p + p.f * (1 - p.p)) * p.C, 9), fb: B('Falta o preço dos vazamentos que o sensor não viu: eles também entram na média.', 'The price of the leaks the sensor missed is not there: they count in the average too.') },
        { c: 'c', v: red(p.s * p.p * p.C + (1 - p.s) * p.p * p.L, 9), fb: B('Faltam os mergulhos por alarme falso. Eles custam o mesmo que os outros.', 'The dives caused by false alarms are missing. They cost the same as the others.') },
      ],
      dicas: p => [
        B('Esperar custa, em média, a chance de vazamento vezes o prejuízo. Quando isso passa do preço do mergulho?', 'Waiting costs, on average, the chance of a leak times the damage. When does that exceed the price of a dive?'),
        B(`Compare $${p.L}p$ com $${p.C}$. No empate exato, as duas opções custam o mesmo, e a pergunta pede quando mergulhar é **mais barato**.`, `Compare $${p.L}p$ with $${p.C}$. At the exact tie both options cost the same, and the question asks when diving is **cheaper**.`),
        B(`Custo médio = (fração de apitos) vezes ${p.C} + (fração de vazamentos em silêncio) vezes ${p.L}. Os apitos somam os certos e os falsos.`, `Average cost = (fraction of beeps) times ${p.C} + (fraction of silent leaks) times ${p.L}. Beeps include the correct and the false ones.`),
      ],
      concluir: p => B(`Para comparar: mergulhar em tudo custa ${p.C} horas por trecho e nunca mergulhar custa ${red(p.p * p.L)}. O limite $C/L$ mostra quanta certeza é preciso ter, e ela cai quando o prejuízo cresce.`, `For comparison: diving everywhere costs ${p.C} hours per segment and never diving costs ${red(p.p * p.L)}. The threshold $C/L$ shows how much certainty you need, and it drops as the damage grows.`),
    },
    {
      id: 'aniversario',
      titulo: B('A colisão provável', 'The likely collision'),
      gerar: r => ({ m: r.um([100, 200, 250, 400, 500, 1000]), n: r.int(3, 5) }),
      pedido: p => B(`Cada arquivo cai em uma de ${p.m} gavetas, todas com a mesma chance e sem depender dos outros arquivos. Com ${p.n} arquivos, qual a chance de pelo menos dois dividirem uma gaveta? Qual o menor número de arquivos em que essa chance chega a 50%? E quantos **pares** de arquivos na mesma gaveta se espera, em média, com $n$ arquivos e $m$ gavetas?`, `Each file lands in one of ${p.m} drawers, all equally likely and regardless of the other files. With ${p.n} files, what is the chance that at least two share a drawer? What is the smallest number of files for which that chance reaches 50%? And how many **pairs** of files in the same drawer do we expect, on average, with $n$ files and $m$ drawers?`),
      campos: [
        { id: 'q', t: 'num', rot: B(`Chance de colisão`, 'Chance of a collision') },
        { id: 'k', t: 'num', rot: B('Menor número de arquivos com 50%', 'Smallest number of files with 50%') },
        { id: 'e', t: 'expr', vars: ['n', 'm'], inteiro: true, dominio: { n: [2, 15], m: [3, 40] }, rot: B('Pares esperados', 'Expected pairs') },
      ],
      certo: p => ({ q: `1-${Array.from({ length: p.n - 1 }, (_, i) => p.m - 1 - i).join('*')}/${p.m}^${p.n - 1}`, k: metade(p.m), e: 'n(n-1)/(2m)' }),
      aceita: p => [{ q: `1-${Array.from({ length: p.n }, (_, i) => p.m - i).join('*')}/${p.m}^${p.n}`, e: 'C(n,2)/m' }],
      erros: p => [
        { c: 'q', v: `${p.n}/${p.m}`, fb: B('Isso compara os arquivos com as gavetas. A colisão acontece entre **pares** de arquivos, e pares há mais.', 'That compares files with drawers. A collision happens between **pairs** of files, and there are more pairs.') },
        { c: 'q', v: `${Array.from({ length: p.n - 1 }, (_, i) => p.m - 1 - i).join('*')}/${p.m}^${p.n - 1}`, fb: B('Essa é a chance de **nenhuma** colisão. Falta o complemento.', 'That is the chance of **no** collision. Take the complement.') },
        { c: 'k', v: p.m / 2, fb: B('Metade das gavetas parece natural, e é muito mais do que o necessário. Multiplique as chances de escapar, uma por arquivo, até passar da metade.', 'Half the drawers feels natural, and it is far more than needed. Multiply the chances of escaping, one per file, until you pass one half.') },
        { c: 'k', v: metade(p.m) - 1, fb: B('Quase: com esse número a chance ainda fica um pouco abaixo de 50%.', 'Almost: with that number the chance is still slightly below 50%.') },
        { c: 'e', v: 'n^2/m', fb: B('Um arquivo não faz par consigo mesmo, e o par (a, b) é o mesmo que (b, a).', 'A file does not pair with itself, and the pair (a, b) is the same as (b, a).') },
        { c: 'e', v: 'n(n-1)/m', fb: B('Você contou cada par duas vezes: (a, b) e (b, a).', 'You counted each pair twice: (a, b) and (b, a).') },
      ],
      dicas: p => [
        B('Pelo complemento: qual a chance de todos caírem em gavetas diferentes?', 'By complement: what is the chance that all land in different drawers?'),
        B(`O segundo arquivo escapa com chance $${p.m - 1}/${p.m}$, o terceiro com $${p.m - 2}/${p.m}$, e assim por diante. Multiplique.`, `The second file escapes with chance $${p.m - 1}/${p.m}$, the third with $${p.m - 2}/${p.m}$, and so on. Multiply.`),
        B(`O número procurado fica perto de $1.18*sqrt(${p.m})$; confira os vizinhos. Para a média, some a chance $1/m$ de cada um dos $C(n; 2)$ pares.`, `The number you want is near $1.18*sqrt(${p.m})$; check its neighbours. For the average, add the chance $1/m$ over each of the $C(n; 2)$ pairs.`),
      ],
      concluir: p => B(`Bastam ${metade(p.m)} arquivos, muito menos que os ${p.m + 1} que **garantem** a colisão. O número cresce com a raiz de $m$, e é por isso que um código de 64 bits passa de 50% de chance de repetir por volta de cinco bilhões de itens.`, `Just ${metade(p.m)} files are enough, far fewer than the ${p.m + 1} that **guarantee** a collision. The number grows with the square root of $m$, which is why a 64-bit code passes a 50% chance of a repeat at around five billion items.`),
    },
  ],
  fecho: {
    limites: B('O resultado depende da taxa inicial. Se ninguém mediu quantos trechos vazam, a conta sai exata sobre um chute. E a independência entre sensores, em cada estado do trecho, é uma hipótese: teste antes de multiplicar.', 'The result depends on the starting rate. If nobody has measured how many segments leak, the calculation is exact about a guess. And independence between sensors, given the state of the segment, is an assumption: test it before multiplying.'),
    trabalho: B('Triagem de fraude, alertas de segurança, testes de diagnóstico, filtros de conteúdo. A pergunta certa numa reunião é “de cada cem alertas, quantos são reais?”.', 'Fraud screening, security alerts, diagnostic tests, content filters. The right question in a meeting is “out of every hundred alerts, how many are real?”.'),
    ponte: B('Para inferência com dados e testes de hipótese, siga para o Finch.stat.', 'For inference with data and hypothesis tests, head to Finch.stat.'),
  },
};
