import { B, r as red } from './_base.js';

const finito = d => { while (d % 2 === 0) d /= 2; return d === 1; };
// número com p bits depois da vírgula binária: 1,b1…bp × 2^e
const arred = (x, p) => { const e = Math.floor(Math.log2(x)), u = 2 ** (e - p), q = x / u, f = Math.floor(q), d = q - f; return (d > .5 || (d === .5 && f % 2) ? f + 1 : f) * u; };
const CASOS = {
  raiz: { tx: p => `sqrt(x + ${p.a}) - sqrt(x)`, certo: p => `${p.a}/(sqrt(x+${p.a})+sqrt(x))`, cru: p => `sqrt(x+${p.a})-sqrt(x)`, x: 1e16, dom: [1, 90], dica: B('Multiplique e divida pela soma das duas raízes.', 'Multiply and divide by the sum of the two roots.'), passo: p => `((x + ${p.a}) - x)/(sqrt(x + ${p.a}) + sqrt(x))` },
  frac: { tx: p => `1/x - 1/(x + ${p.a})`, certo: p => `${p.a}/(x(x+${p.a}))`, cru: p => `1/x-1/(x+${p.a})`, x: 1e16, dom: [1, 90], dica: B('Reduza ao mesmo denominador.', 'Bring them to a common denominator.'), passo: p => `((x + ${p.a}) - x)/(x (x + ${p.a}))` },
  ln: { tx: p => `(x + ${p.a})^2 - x^2`, certo: p => `${2 * p.a}x+${p.a * p.a}`, cru: p => `(x+${p.a})^2-x^2`, x: 1e17, dom: [1, 90], dica: B('Desenvolva o quadrado e cancele no papel.', 'Expand the square and cancel on paper.'), passo: p => `x^2 + ${2 * p.a}x + ${p.a * p.a} - x^2` },
};

export default {
  id: 'av-flutuante', estrato: 'metodos', mundo: 10, quem: 'delta', minutos: 45,
  titulo: B('O número que não cabe', 'The number that does not fit'),
  resumo: B('Binário, arredondamento, somas que somem e contas reescritas para não perder precisão.', 'Binary, rounding, sums that vanish and formulas rewritten to keep precision.'),
  caso: [
    B('Em 1991, um sistema antimíssil ficou ligado por cem horas. O relógio dele somava décimos de segundo, e 0.1 não cabe exato em binário. O atraso acumulado chegou a um terço de segundo, tempo em que um míssil anda meio quilômetro. Vinte e oito pessoas morreram.', 'In 1991, an anti-missile system had been running for a hundred hours. Its clock added tenths of a second, and 0.1 does not fit exactly in binary. The accumulated drift reached a third of a second, during which a missile travels half a kilometre. Twenty-eight people died.'),
    B('Nenhuma linha do programa estava “errada” no papel. Você vai ver de onde sai a perda, medir o tamanho dela e reescrever contas para que não importe.', 'No line of the program was “wrong” on paper. You will see where the loss comes from, measure it and rewrite calculations so that it does not matter.'),
  ],
  ideia: [
    B('Em binário, as casas depois da vírgula valem 1/2, 1/4, 1/8 e assim por diante. Uma fração irredutível $a/b$ só termina se $b$ for potência de 2. É por isso que 1/10 vira uma dízima: $10 = 2*5$, e o 5 atrapalha.', 'In binary, the places after the point are worth 1/2, 1/4, 1/8 and so on. A reduced fraction $a/b$ only terminates if $b$ is a power of 2. That is why 1/10 repeats forever: $10 = 2*5$, and the 5 gets in the way.'),
    B('Um **ponto flutuante** guarda um número como $(1 + b_1/2 + b_2/4 + … + b_p/2^p) * 2^e$: $p$ casas binárias e um expoente. Entre $2^e$ e $2^(e + 1)$, os números que existem ficam separados por $2^(e - p)$. Quanto maior o número, mais largo o vão.', 'A **floating point** number is stored as $(1 + b_1/2 + b_2/4 + … + b_p/2^p) * 2^e$: $p$ binary places and an exponent. Between $2^e$ and $2^(e + 1)$, the numbers that exist are spaced $2^(e - p)$ apart. The larger the number, the wider the gap.'),
    B('Cada operação arredonda para o vizinho mais próximo, então o erro **relativo** não passa de $2^(-p - 1)$. Parece ótimo, e é, até você subtrair dois números quase iguais: os dígitos bons se cancelam e sobra o erro. É o **cancelamento**.', 'Each operation rounds to the nearest neighbour, so the **relative** error is at most $2^(-p - 1)$. That sounds great, and it is, until you subtract two nearly equal numbers: the good digits cancel and the error is left. This is **cancellation**.'),
    B('**O remédio é álgebra.** Duas expressões iguais no papel podem ter precisões muito diferentes na máquina. Reescreva para fazer a subtração antes, com as letras, e não com os números já arredondados.', '**The cure is algebra.** Two expressions that are equal on paper can have very different precision on a machine. Rewrite so the subtraction happens first, with letters, not with numbers that are already rounded.'),
  ],
  exemplo: {
    titulo: B('Somar com 3 casas binárias', 'Adding with 3 binary places'),
    passos: [
      B('Com $p = 3$, entre 8 e 16 existem só 8, 9, 10, …, 15: o vão é $2^(3 - 3) = 1$.', 'With $p = 3$, between 8 and 16 only 8, 9, 10, …, 15 exist: the gap is $2^(3 - 3) = 1$.'),
      B('Quero $10 + 0.4$. O resultado exato, 10.4, não existe. O vizinho mais próximo é 10: a parcela sumiu.', 'I want $10 + 0.4$. The exact result, 10.4, does not exist. The nearest neighbour is 10: the term vanished.'),
      B('Somando 0.4 dez vezes, uma por vez, continuo em 10. Somando os pequenos antes, chego a 4.5 (essas somas também arredondam). Aí $10 + 4.5$ cai no meio entre 14 e 15, e o desempate dá 14, que é o valor certo.', 'Adding 0.4 ten times, one at a time, I stay at 10. Adding the small ones first, I get 4.5 (those sums round too). Then $10 + 4.5$ falls halfway between 14 and 15, and the tie-break gives 14, which is the right value.'),
      B('A ordem mudou o resultado. No papel a soma é associativa; na máquina, não.', 'The order changed the result. On paper addition is associative; on a machine it is not.'),
    ],
  },
  exercicios: [
    {
      id: 'binario',
      titulo: B('Quais cabem exatos', 'Which ones fit exactly'),
      gerar: r => { const e = r.int(3, 6), m = 2 * r.int(1, 2 ** (e - 1) - 1) + 1, D = r.varios([3, 5, 6, 7, 10, 12, 20, 25], 3).concat(r.varios([4, 8, 16, 32, 64], 2)); return { e, m, D: r.varios(D, 5), t: [r.int(3, 9), r.um([5, 10, 25])] }; },
      vale: p => p.m < 2 ** p.e && p.m > 1 && 2 ** p.e !== p.D[0],
      pedido: p => B(`Escreva ${p.m / 2 ** p.e} como fração $m/2^k$ com o menor $k$ possível e diga quantas casas binárias depois da vírgula ele usa. Depois, da lista ${p.D.map(d => `$1/${d}$`).join(', ')}, separe os **denominadores** das frações que cabem exatas em binário.`, `Write ${p.m / 2 ** p.e} as a fraction $m/2^k$ with the smallest possible $k$ and say how many binary places after the point it uses. Then, from the list ${p.D.map(d => `$1/${d}$`).join(', ')}, pick the **denominators** of the fractions that fit exactly in binary.`),
      campos: [{ id: 'm', t: 'num', rot: B('$m$', '$m$') }, { id: 'k', t: 'num', rot: B('$k$, as casas binárias', '$k$, the binary places') }, { id: 'c', t: 'conj', rot: B('Denominadores exatos (separe com ;)', 'Exact denominators (separate with ;)') }],
      certo: p => ({ m: p.m, k: p.e, c: p.D.filter(finito) }),
      erros: p => [
        { c: 'm', v: 2 * p.m, fb: B('A fração vale o mesmo, mas ainda dá para dividir em cima e embaixo por 2.', 'The fraction has the same value, but you can still divide top and bottom by 2.') },
        { c: 'c', v: p.D.filter(d => d % 2 === 0), fb: B('Ser par não basta: 6 e 10 são pares e trazem um 3 e um 5 escondidos. O denominador precisa ser **só** de fatores 2.', 'Being even is not enough: 6 and 10 are even and hide a 3 and a 5. The denominator must have **only** factors of 2.') },
      ].filter(e => e.c !== 'c' || p.D.some(d => d % 2 === 0 && !finito(d))),
      dicas: p => [
        B('Dobre o número até ele virar inteiro. Quantas vezes você dobrou?', 'Double the number until it becomes an integer. How many times did you double it?'),
        B(`Depois de ${p.e} dobras, ${p.m / 2 ** p.e} vira ${p.m}.`, `After ${p.e} doublings, ${p.m / 2 ** p.e} becomes ${p.m}.`),
        B('Fatore cada denominador. Só servem 2, 4, 8, 16, 32, 64: nenhum outro primo pode aparecer.', 'Factor each denominator. Only 2, 4, 8, 16, 32, 64 work: no other prime may appear.'),
      ],
      concluir: () => B('Dinheiro em centavos cai no caso ruim: 1/100 não é exato. Por isso sistemas financeiros contam centavos inteiros ou usam decimais de verdade.', 'Money in cents falls into the bad case: 1/100 is not exact. That is why financial systems count whole cents or use true decimals.'),
    },
    {
      id: 'vaos',
      titulo: B('O vão entre dois números', 'The gap between two numbers'),
      gerar: r => { const p = r.um([3, 4, 5]), e = r.int(3, 7), u = 2 ** (e - p), k = r.int(1, 2 ** p - 2), x = 2 ** e + k * u + u * r.um([.3, .7, .4, .6]); return { p, e, u, x: red(x, 5) }; },
      vale: p => p.u !== 1,
      pedido: p => B(`Uma máquina guarda ${p.p} casas binárias depois do 1. Qual é o vão entre números vizinhos perto de ${p.x}? Que número ela guarda no lugar de ${p.x}? E qual a menor potência de 2 que limita o erro **relativo** de qualquer arredondamento nessa máquina?`, `A machine stores ${p.p} binary places after the 1. What is the gap between neighbouring numbers near ${p.x}? Which number does it store instead of ${p.x}? And what is the smallest power of 2 that bounds the **relative** error of any rounding on this machine?`),
      campos: [{ id: 'u', t: 'num', rot: B('Vão', 'Gap') }, { id: 'g', t: 'num', rot: B('Número guardado', 'Stored number') }, { id: 'e', t: 'num', exato: true, rot: B('Limite do erro relativo', 'Bound on the relative error') }],
      certo: p => ({ u: p.u, g: arred(p.x, p.p), e: `2^(-${p.p + 1})` }),
      erros: p => { const f = Math.floor(p.x / p.u) * p.u, g = arred(p.x, p.p); return [
        { c: 'u', v: `2^(-${p.p})`, fb: B(`Esse é o vão entre 1 e 2. Perto de ${p.x} o expoente é ${p.e}, e o vão fica $2^${p.e}$ vezes maior.`, `That is the gap between 1 and 2. Near ${p.x} the exponent is ${p.e}, and the gap is $2^${p.e}$ times larger.`) },
        { c: 'g', v: g === f ? f + p.u : f, fb: B('Esse é um dos dois vizinhos, mas o outro está mais perto.', 'That is one of the two neighbours, but the other one is closer.') },
        { c: 'e', v: `2^(-${p.p})`, fb: B('Arredondar erra no máximo **meio** vão.', 'Rounding misses by at most **half** a gap.') },
      ]; },
      dicas: p => [
        B(`Entre que duas potências de 2 está ${p.x}?`, `Between which two powers of 2 is ${p.x}?`),
        B(`Está entre $2^${p.e}$ e $2^${p.e + 1}$. O vão ali é $2^(${p.e} - ${p.p})$.`, `It is between $2^${p.e}$ and $2^${p.e + 1}$. The gap there is $2^(${p.e} - ${p.p})$.`),
        B(`Conte a partir de ${2 ** p.e} de ${p.u} em ${p.u} e escolha o mais próximo. O pior erro é meio vão, comparado com $2^${p.e}$.`, `Count from ${2 ** p.e} in steps of ${p.u} and pick the nearest. The worst error is half a gap, compared with $2^${p.e}$.`),
      ],
      concluir: () => B('O float comum tem $p = 23$ e o double tem $p = 52$: erro relativo perto de $10^(-7)$ e de $10^(-16)$. O erro absoluto cresce com o número, o relativo não.', 'A regular float has $p = 23$ and a double has $p = 52$: relative errors near $10^(-7)$ and $10^(-16)$. The absolute error grows with the number, the relative one does not.'),
    },
    {
      id: 'relogio',
      titulo: B('O relógio que para', 'The clock that stops'),
      gerar: r => ({ m: r.int(5, 10), p: 23 }),
      pedido: p => B(`Um jogo guarda o tempo, em segundos, num float com 23 casas binárias, e a cada quadro soma $1/${2 ** p.m}$ de segundo. Em que instante o relógio para de andar, porque a soma volta ao mesmo número? (No empate exato, a máquina escolhe o vizinho par, que aqui é o número onde o relógio já está.) Dê em segundos e em horas. E qual é o primeiro inteiro positivo que esse float **não** consegue guardar?`, `A game stores time, in seconds, in a float with 23 binary places, and adds $1/${2 ** p.m}$ of a second every frame. At what moment does the clock stop, because the sum returns the same number? (On an exact tie, the machine picks the even neighbour, which here is the number the clock is already on.) Answer in seconds and in hours. And which is the first positive integer this float **cannot** store?`),
      campos: [{ id: 's', t: 'num', rot: B('Segundos', 'Seconds') }, { id: 'h', t: 'num', rot: B('Horas', 'Hours') }, { id: 'n', t: 'num', rot: B('Primeiro inteiro impossível', 'First impossible integer') }],
      certo: p => ({ s: `2^${24 - p.m}`, h: `2^${24 - p.m}/3600`, n: '2^24+1' }),
      erros: p => [
        { c: 's', v: `2^${23 - p.m}`, fb: B('Aí o passo ainda é igual ao vão, e a soma funciona. Ela para quando o passo é **metade** do vão.', 'There the step still equals the gap, and the sum works. It stops when the step is **half** the gap.') },
        { c: 's', v: '2^24', fb: B(`Isso vale para passos de 1 segundo. O passo aqui é ${2 ** p.m} vezes menor.`, `That is for steps of 1 second. The step here is ${2 ** p.m} times smaller.`) },
        { c: 'h', v: `2^${24 - p.m}/60`, fb: B('Isso são minutos. Uma hora tem 3600 segundos.', 'Those are minutes. An hour has 3600 seconds.') },
        { c: 'n', v: '2^24', fb: B('Esse cabe: é uma potência de 2. O seguinte é que cai no meio de um vão de 2.', 'That one fits: it is a power of 2. The next one falls in the middle of a gap of 2.') },
        { c: 'n', v: '2^23+1', fb: B('Entre $2^23$ e $2^24$ o vão é 1, então todos os inteiros ainda cabem.', 'Between $2^23$ and $2^24$ the gap is 1, so every integer still fits.') },
      ],
      dicas: p => [
        B('A soma volta ao mesmo número quando o passo não passa de meio vão.', 'The sum returns the same number when the step is at most half a gap.'),
        B(`O vão em $2^e$ é $2^(e - 23)$. Metade dele é $2^(e - 24)$. Iguale a $2^(-${p.m})$.`, `The gap at $2^e$ is $2^(e - 23)$. Half of it is $2^(e - 24)$. Set it equal to $2^(-${p.m})$.`),
        B(`$e = 24 - ${p.m} = ${24 - p.m}$, então $2^${24 - p.m}$ segundos. Para os inteiros, procure onde o vão passa de 1 para 2.`, `$e = 24 - ${p.m} = ${24 - p.m}$, so $2^${24 - p.m}$ seconds. For the integers, look for where the gap goes from 1 to 2.`),
      ],
      concluir: p => B(`O jogo trava depois de ${red(2 ** (24 - p.m) / 3600, 1)} horas ligado, e nenhum teste de dez minutos mostra isso. A saída é contar quadros num inteiro e multiplicar só na hora de usar.`, `The game freezes after running for ${red(2 ** (24 - p.m) / 3600, 1)} hours, and no ten-minute test shows it. The fix is to count frames in an integer and multiply only when needed.`),
    },
    {
      id: 'cancelamento',
      titulo: B('A mesma conta, sem perder os dígitos', 'The same calculation, keeping the digits'),
      gerar: r => ({ q: r.um(['raiz', 'frac', 'ln']), a: r.int(1, 9) }),
      pedido: p => { const c = CASOS[p.q], f = c.tx(p); return B(`Para $x$ positivo e enorme, a expressão $${f}$ subtrai dois números quase iguais. Reescreva-a de um jeito igual no papel, mas sem essa subtração. A sua resposta será calculada em ponto flutuante com $x = 10^${Math.round(Math.log10(c.x))}$ e comparada com o valor exato.`, `For huge positive $x$, the expression $${f}$ subtracts two nearly equal numbers. Rewrite it in a way that is equal on paper but without that subtraction. Your answer will be computed in floating point with $x = 10^${Math.round(Math.log10(c.x))}$ and compared with the exact value.`); },
      campos: p => [{ id: 'f', t: 'expr', vars: ['x'], dominio: { x: CASOS[p.q].dom }, tol: 1e-7, rot: B('Expressão reescrita', 'Rewritten expression') }],
      certo: p => ({ f: CASOS[p.q].certo(p) }),
      falha: p => [{ f: CASOS[p.q].cru(p) }],
      conferir: (p, v, U) => {
        const c = CASOS[p.q], x = c.x, bom = U.avaliar(U.ler(c.certo(p), { vars: ['x'] }), { x }), seu = U.avaliar(v.f, { x }), cru = U.avaliar(U.ler(c.cru(p), { vars: ['x'] }), { x });
        const e = Math.abs(seu - bom) / Math.abs(bom);
        return e < 1e-9 ? null : { c: 'f', fb: B(`No papel está igual. Na máquina, com $x = 10^${Math.round(Math.log10(x))}$, ela dá ${Number(seu.toPrecision(6))} e o valor certo é ${Number(bom.toPrecision(6))}${seu === cru ? ', a mesma perda da expressão original' : ''}. Ainda há uma subtração de números quase iguais.`, `On paper it is equal. On the machine, with $x = 10^${Math.round(Math.log10(x))}$, it gives ${Number(seu.toPrecision(6))} and the right value is ${Number(bom.toPrecision(6))}${seu === cru ? ', the same loss as the original' : ''}. There is still a subtraction of nearly equal numbers.`) };
      },
      dicas: p => [
        B('Onde está a subtração perigosa? Faça-a com as letras, antes de qualquer número entrar.', 'Where is the dangerous subtraction? Do it with letters, before any number comes in.'),
        CASOS[p.q].dica,
        B(`Chegue a $${CASOS[p.q].passo(p)}$ e cancele o $x$ no papel. O que sobra em cima é só um número ou uma soma.`, `Reach $${CASOS[p.q].passo(p)}$ and cancel the $x$ on paper. What is left on top is just a number or a sum.`),
      ],
      concluir: () => B('Nenhum dígito a mais foi usado: só álgebra. Antes de trocar float por double, procure a subtração que está jogando os dígitos fora.', 'Not a single extra digit was used: only algebra. Before switching from float to double, look for the subtraction that is throwing digits away.'),
    },
    {
      id: 'bhaskara',
      titulo: B('Consertar a fórmula que todo mundo usa', 'Fixing the formula everyone uses'),
      gerar: r => ({ b: r.um([200, 300, 400, 500, 600, 800]), c: r.int(1, 9) }),
      vale: p => { const d = Math.sqrt(p.b * p.b - 4 * p.c), r3 = Number((p.b - Number(d.toFixed(2))) / 2); return Math.abs(r3 - p.c / p.b) > .0004; },
      pedido: p => B(`A equação $x^2 - b x + c = 0$, com $b$ e $c$ positivos e $b$ muito maior que $c$, tem uma raiz grande e uma pequena. A fórmula de sempre dá a pequena como $(b - sqrt(b^2 - 4c))/2$, e perde tudo no cancelamento. Escreva uma fórmula para a raiz pequena que sobreviva a $b = 10^8$ e $c = 1$. Depois use-a para $b = ${p.b}$ e $c = ${p.c}$, com quatro algarismos corretos.`, `The equation $x^2 - b x + c = 0$, with $b$ and $c$ positive and $b$ much larger than $c$, has one large and one small root. The usual formula gives the small one as $(b - sqrt(b^2 - 4c))/2$ and loses everything to cancellation. Write a formula for the small root that survives $b = 10^8$ and $c = 1$. Then use it for $b = ${p.b}$ and $c = ${p.c}$, with four correct digits.`),
      campos: [{ id: 'f', t: 'expr', vars: ['b', 'c'], dominio: { b: [30, 90], c: [1, 9] }, tol: 1e-7, rot: B('Raiz pequena', 'Small root') }, { id: 'x', t: 'num', rot: B('Valor numérico', 'Numerical value') }],
      livres: ['x'],
      certo: p => ({ f: '2c/(b+sqrt(b^2-4c))', x: Number((2 * p.c / (p.b + Math.sqrt(p.b * p.b - 4 * p.c))).toPrecision(6)) }),
      erros: () => [
        { c: 'f', v: '(b+sqrt(b^2-4c))/2', fb: B('Essa é a raiz grande, e ela sai precisa. Use-a: qual é o produto das duas raízes?', 'That is the large root, and it comes out accurate. Use it: what is the product of the two roots?') },
        { c: 'f', v: 'c/b', fb: B('Boa aproximação, mas não é a raiz: falta o resto da conta.', 'A good approximation, but not the root: the rest of the calculation is missing.') },
        { c: 'f', v: 'c/(b+sqrt(b^2-4c))', fb: B('Falta um fator 2: a raiz grande é a soma **dividida por 2**.', 'A factor of 2 is missing: the large root is the sum **divided by 2**.') },
      ],
      falha: p => [{ f: '(b-sqrt(b^2-4c))/2' }, { x: String(p.c) }],
      conferir: (p, v, U) => {
        const s = U.avaliar(v.f, { b: 1e8, c: 1 });
        if (Math.abs(s - 1e-8) > 1e-14) return { c: 'f', fb: B(`No papel está igual. Com $b = 10^8$ e $c = 1$ ela dá ${Number(s.toPrecision(4))}, e a raiz é 0.00000001: erro de ${Math.round(Math.abs(s - 1e-8) / 1e-8 * 100)}%. A subtração perigosa continua aí.`, `On paper it is equal. With $b = 10^8$ and $c = 1$ it gives ${Number(s.toPrecision(4))}, and the root is 0.00000001: a ${Math.round(Math.abs(s - 1e-8) / 1e-8 * 100)}% error. The dangerous subtraction is still there.`) };
        const x = 2 * p.c / (p.b + Math.sqrt(p.b * p.b - 4 * p.c)), e = Math.abs(v.x - x) / x;
        return e < 6e-4 ? null : { c: 'x', fb: e < .2 ? B('Está perto, mas faltam algarismos. Use a fórmula nova: ela não pede raiz com muitas casas.', 'Close, but digits are missing. Use the new formula: it does not need a square root with many places.') : B(`Substitua na equação: $x^2 - ${p.b}x + ${p.c}$ precisa dar quase zero.`, `Substitute into the equation: $x^2 - ${p.b}x + ${p.c}$ must be almost zero.`) };
      },
      dicas: p => [
        B('A raiz grande não tem cancelamento: ela soma. Como tirar a pequena a partir dela?', 'The large root has no cancellation: it adds. How can you get the small one from it?'),
        B('O produto das raízes de $x^2 - b x + c$ é $c$. Ou multiplique em cima e embaixo por $b + sqrt(b^2 - 4c)$.', 'The product of the roots of $x^2 - b x + c$ is $c$. Or multiply top and bottom by $b + sqrt(b^2 - 4c)$.'),
        B(`A pequena é $c$ dividido pela grande: $2c/(b + sqrt(b^2 - 4c))$. Com os números, o denominador é quase $${2 * p.b}$.`, `The small one is $c$ divided by the large one: $2c/(b + sqrt(b^2 - 4c))$. With the numbers, the denominator is almost $${2 * p.b}$.`),
      ],
      concluir: () => B('Bibliotecas sérias calculam primeiro a raiz sem cancelamento e tiram a outra pelo produto. A fórmula da escola está certa. Quem não aguenta é a máquina.', 'Serious libraries compute the root without cancellation first and get the other from the product. The school formula is right. It is the machine that cannot cope.'),
    },
  ],
  fecho: {
    limites: B('Reescrever não salva um problema mal condicionado, em que a própria resposta muda muito com um erro mínimo nos dados. Primeiro descubra se a culpa é da conta ou do problema.', 'Rewriting does not rescue an ill-conditioned problem, where the answer itself changes a lot with a tiny error in the data. First find out whether to blame the calculation or the problem.'),
    trabalho: B('Nunca compare floats com `==`; use uma tolerância relativa. Some do menor para o maior ou use `math.fsum`. Dinheiro, em centavos inteiros. E relógio, em contagem de passos.', 'Never compare floats with `==`; use a relative tolerance. Add from smallest to largest or use `math.fsum`. Money goes in whole cents. And clocks go in step counts.'),
  },
};
