import { B, pol, faixa } from './_base.js';
import { mdcN } from '../../js/jogo/avancado/algebra.js';

const vale = (a, c, n) => a ** n > c * n * n;
const base = p => { let n = 60; while (n > 1 && vale(p.a, p.c, n - 1)) n--; return n; };
const passo = a => { let n = 1; while ((n + 1) ** 2 > a * n * n) n++; return n; };
const paga = (p, q, t) => { for (let y = 0; q * y <= t; y++) if ((t - q * y) % p === 0) return [(t - q * y) / p, y]; return null; };

export default {
  id: 'av-inducao', estrato: 'provas', mundo: 2, quem: 'axiom', minutos: 50,
  titulo: B('A escada da indução', 'The induction ladder'),
  resumo: B('Base, passo, provas quebradas, desigualdades e indução com várias bases.', 'Base, step, broken proofs, inequalities and induction with several bases.'),
  caso: [
    B('Um programa soma os sinais de uma cadeia de sensores com um laço. Alguém trocou o laço por uma fórmula, que é mil vezes mais rápida. Ela acerta para 1, 2, 3 e 100 sensores. E para os outros infinitos tamanhos?', 'A program adds up the signals of a sensor chain with a loop. Someone replaced the loop with a formula, a thousand times faster. It is right for 1, 2, 3 and 100 sensors. What about the infinitely many other sizes?'),
    B('A indução responde de uma vez só, com duas verificações. Você vai usá-la para provar fórmulas, para achar o defeito de provas erradas e para garantir que um caixa consegue pagar qualquer valor.', 'Induction settles it once and for all with two checks. You will use it to prove formulas, to find the flaw in wrong proofs and to guarantee that a till can pay any amount.'),
  ],
  ideia: [
    B('Quero provar $P(n)$ para todo $n ≥ 1$. Verifico a **base**: $P(1)$ vale. Depois o **passo**: sempre que $P(n)$ vale, $P(n + 1)$ também vale. É uma escada: alcanço o primeiro degrau e sei subir de qualquer um para o próximo.', 'I want to prove $P(n)$ for every $n ≥ 1$. I check the **base**: $P(1)$ holds. Then the **step**: whenever $P(n)$ holds, $P(n + 1)$ holds too. It is a ladder: I reach the first rung and I can climb from any rung to the next.'),
    B('**Por que isso basta?** Suponha que $P$ falhe em algum número e olhe o menor deles, $m$. Ele não é 1, pela base. Então $P(m - 1)$ vale, e o passo dá $P(m)$. Contradição: não há menor falha, logo não há falha.', '**Why is this enough?** Suppose $P$ fails somewhere and look at the smallest failure, $m$. It is not 1, by the base. So $P(m - 1)$ holds, and the step gives $P(m)$. Contradiction: there is no smallest failure, hence no failure.'),
    B('No passo, supor $P(n)$ não é trapaça. Você não está supondo o que quer provar: está mostrando que **um caso puxa o seguinte**. A trapaça seria esquecer a base.', 'In the step, assuming $P(n)$ is not cheating. You are not assuming what you want to prove: you are showing that **one case pulls the next**. Cheating would be forgetting the base.'),
    B('Às vezes $P(n + 1)$ depende de um caso mais antigo, não do vizinho. A **indução forte** supõe todos os casos anteriores. Se o passo volta $k$ degraus, são necessárias $k$ bases.', 'Sometimes $P(n + 1)$ depends on an older case, not on its neighbour. **Strong induction** assumes all earlier cases. If the step goes back $k$ rungs, you need $k$ bases.'),
  ],
  exemplo: {
    titulo: B('Provar que $1 + 2 + … + n = n(n + 1)/2$', 'Proving that $1 + 2 + … + n = n(n + 1)/2$'),
    passos: [
      B('Base, $n = 1$: a soma é 1 e a fórmula dá $1*2/2 = 1$.', 'Base, $n = 1$: the sum is 1 and the formula gives $1*2/2 = 1$.'),
      B('Passo: suponho que a fórmula vale para $n$. A soma até $n + 1$ é a soma até $n$ mais o termo novo: $n(n + 1)/2 + (n + 1)$.', 'Step: I assume the formula holds for $n$. The sum up to $n + 1$ is the sum up to $n$ plus the new term: $n(n + 1)/2 + (n + 1)$.'),
      B('Ponho $n + 1$ em evidência: $(n + 1)(n/2 + 1) = (n + 1)(n + 2)/2$.', 'I factor out $n + 1$: $(n + 1)(n/2 + 1) = (n + 1)(n + 2)/2$.'),
      B('É a mesma fórmula com $n + 1$ no lugar de $n$. O passo está feito, e a fórmula vale para todos.', 'It is the same formula with $n + 1$ in place of $n$. The step is done, and the formula holds for all.'),
    ],
  },
  exercicios: [
    {
      id: 'soma',
      titulo: B('Do laço para a fórmula', 'From loop to formula'),
      gerar: r => ({ a: r.int(2, 7), b: r.naoZero(-5, 6) }),
      vale: p => p.a + p.b !== 0 && p.a % 2 + Math.abs(p.b) % 2 < 3 && p.a !== Math.abs(p.b),
      pedido: p => B(`Um laço calcula $S(n) = soma(k = 1; n; (${pol([[p.a, 'k'], [p.b, '']])}))$. Escreva $S(n)$ sem somatório. Depois escreva o termo que entra quando $n$ vira $n + 1$: é ele que o passo da indução precisa somar.`, `A loop computes $S(n) = soma(k = 1; n; (${pol([[p.a, 'k'], [p.b, '']])}))$. Write $S(n)$ without the sum. Then write the term that comes in when $n$ becomes $n + 1$: it is what the induction step has to add.`),
      campos: [{ id: 's', t: 'expr', vars: ['n'], rot: B('$S(n)$', '$S(n)$') }, { id: 't', t: 'expr', vars: ['n'], rot: B('$S(n + 1) - S(n)$', '$S(n + 1) - S(n)$') }],
      certo: p => ({ s: `${p.a}*n(n+1)/2+(${p.b})*n`, t: `${p.a}(n+1)+(${p.b})` }),
      aceita: p => [{ s: `n(${p.a}n+${p.a + 2 * p.b})/2`, t: `${p.a}n+(${p.a + p.b})` }],
      erros: p => [
        { c: 's', v: `${p.a}*n(n+1)/2+(${p.b})`, fb: B(`O ${p.b} aparece em cada uma das $n$ parcelas. Some-o $n$ vezes.`, `The ${p.b} appears in each of the $n$ terms. Add it $n$ times.`) },
        { c: 's', v: `${p.a}n+(${p.b})`, fb: B('Essa é a última parcela, não a soma de todas.', 'That is the last term, not the sum of all of them.') },
        { c: 's', v: `${p.a}*n(n-1)/2+(${p.b})*n`, fb: B('Confira com $n = 1$: a soma precisa dar a primeira parcela. A sua conta parou uma parcela antes.', 'Check with $n = 1$: the sum must give the first term. Yours stopped one term early.') },
        { c: 't', v: `${p.a}n+(${p.b})`, fb: B('Esse é o termo de número $n$, que já estava na soma. O novo é o de número $n + 1$.', 'That is term number $n$, already in the sum. The new one is number $n + 1$.') },
        { c: 't', v: `${p.a}n+(${p.b})+1`, fb: B('Troque $k$ por $n + 1$ em toda a parcela: o coeficiente também multiplica o 1.', 'Replace $k$ with $n + 1$ in the whole term: the coefficient multiplies the 1 too.') },
      ],
      dicas: p => [
        B('Separe em duas somas: a parte com $k$ e a parte fixa.', 'Split it into two sums: the part with $k$ and the constant part.'),
        B(`$${p.a}(1 + 2 + … + n)$ usa o resultado do exemplo. A parte fixa é ${p.b} somado $n$ vezes.`, `$${p.a}(1 + 2 + … + n)$ uses the result from the example. The constant part is ${p.b} added $n$ times.`),
        B(`$S(n) = ${p.a} n(n + 1)/2 + (${p.b}) n$. Para o termo novo, troque $k$ por $n + 1$ em $${pol([[p.a, 'k'], [p.b, '']])}$.`, `$S(n) = ${p.a} n(n + 1)/2 + (${p.b}) n$. For the new term, replace $k$ with $n + 1$ in $${pol([[p.a, 'k'], [p.b, '']])}$.`),
      ],
      concluir: p => B(`Base: $S(1) = ${p.a + p.b}$, a primeira parcela. Passo: $S(n)$ mais o termo novo dá a fórmula em $n + 1$. O laço de $n$ voltas virou uma conta só, com garantia.`, `Base: $S(1) = ${p.a + p.b}$, the first term. Step: $S(n)$ plus the new term gives the formula at $n + 1$. The loop with $n$ turns became a single calculation, guaranteed.`),
    },
    {
      id: 'geometrica',
      titulo: B('Cada nível multiplica', 'Each level multiplies'),
      gerar: r => ({ r: r.int(3, 9), c: r.int(2, 6) }),
      vale: p => p.r !== p.c,
      pedido: p => B(`Uma árvore de servidores tem ${p.c} máquinas no nível 0, e cada máquina comanda ${p.r} no nível seguinte. Escreva o total $T(n)$ de máquinas nos níveis de 0 a $n$. Depois, o que o passo da indução soma a $T(n)$, e quantas máquinas há até o nível 5.`, `A tree of servers has ${p.c} machines at level 0, and each machine commands ${p.r} at the next level. Write the total $T(n)$ of machines on levels 0 to $n$. Then, what the induction step adds to $T(n)$, and how many machines there are up to level 5.`),
      campos: [{ id: 's', t: 'expr', vars: ['n'], inteiro: true, dominio: { n: [1, 9] }, rot: B('$T(n)$', '$T(n)$') }, { id: 't', t: 'expr', vars: ['n'], inteiro: true, dominio: { n: [1, 9] }, rot: B('O que o passo soma', 'What the step adds') }, { id: 'q', t: 'num', rot: B('$T(5)$', '$T(5)$') }],
      certo: p => ({ s: `${p.c}(${p.r}^(n+1)-1)/${p.r - 1}`, t: `${p.c}*${p.r}^(n+1)`, q: p.c * (p.r ** 6 - 1) / (p.r - 1) }),
      erros: p => [
        { c: 's', v: `${p.c}(${p.r}^n-1)/${p.r - 1}`, fb: B('Teste com $n = 0$: deve haver as máquinas do nível 0. De 0 a $n$ são $n + 1$ níveis.', 'Test $n = 0$: the level 0 machines must be there. From 0 to $n$ there are $n + 1$ levels.') },
        { c: 's', v: `${p.c}*${p.r}^n`, fb: B('Isso conta só o último nível. Falta somar os anteriores.', 'That counts only the last level. The earlier ones are missing.') },
        { c: 's', v: `(${p.r}^(n+1)-1)/${p.r - 1}`, fb: B(`A árvore começa com ${p.c} máquinas, não com uma só.`, `The tree starts with ${p.c} machines, not a single one.`) },
        { c: 't', v: `${p.c}*${p.r}^n`, fb: B('Esse é o nível $n$, que já está em $T(n)$. O passo acrescenta o nível $n + 1$.', 'That is level $n$, already in $T(n)$. The step adds level $n + 1$.') },
        { c: 'q', v: p.c * p.r ** 5, fb: B('Essas são as máquinas do nível 5. A pergunta é o total até ele.', 'Those are the machines at level 5. The question asks for the total up to it.') },
        { c: 'q', v: p.c * (p.r ** 5 - 1) / (p.r - 1), fb: B('Faltou um nível: de 0 a 5 são seis níveis.', 'One level is missing: from 0 to 5 there are six levels.') },
      ],
      dicas: p => [
        B(`Escreva a soma e, embaixo, a mesma soma multiplicada por ${p.r}. O que acontece quando você subtrai?`, `Write the sum and, below it, the same sum multiplied by ${p.r}. What happens when you subtract?`),
        B(`Quase tudo cancela: $${p.r}T(n) - T(n) = ${p.c}*${p.r}^(n + 1) - ${p.c}$.`, `Almost everything cancels: $${p.r}T(n) - T(n) = ${p.c}*${p.r}^(n + 1) - ${p.c}$.`),
        B(`Divida por ${p.r - 1}: $T(n) = ${p.c}(${p.r}^(n + 1) - 1)/${p.r - 1}$. O passo soma o nível $n + 1$, que tem $${p.c}*${p.r}^(n + 1)$ máquinas.`, `Divide by ${p.r - 1}: $T(n) = ${p.c}(${p.r}^(n + 1) - 1)/${p.r - 1}$. The step adds level $n + 1$, which has $${p.c}*${p.r}^(n + 1)$ machines.`),
      ],
      concluir: p => B(`Confira o passo: $${p.c}(${p.r}^(n + 1) - 1)/${p.r - 1} + ${p.c}*${p.r}^(n + 1) = ${p.c}(${p.r}^(n + 2) - 1)/${p.r - 1}$. O último nível sozinho tem a maior parte das máquinas: é por isso que árvores muito largas ficam rasas.`, `Check the step: $${p.c}(${p.r}^(n + 1) - 1)/${p.r - 1} + ${p.c}*${p.r}^(n + 1) = ${p.c}(${p.r}^(n + 2) - 1)/${p.r - 1}$. The last level alone holds most of the machines: that is why very wide trees stay shallow.`),
    },
    {
      id: 'desigualdade',
      titulo: B('A partir de quando?', 'From when on?'),
      gerar: r => ({ a: r.um([2, 3, 4]), c: r.int(1, 40) }),
      vale: p => base(p) > passo(p.a) && base(p) > 2,
      pedido: p => B(`O método A gasta $${p.c === 1 ? '' : p.c}n^2$ passos e o B gasta $${p.a}^n$. Prove que a partir de algum ponto B é **sempre** mais caro. Primeiro, o menor $n$ a partir do qual o passo da indução funciona, isto é, $(n + 1)^2 ≤ ${p.a} n^2$. Depois, o menor $N$ que serve de base: $${p.a}^n > ${p.c === 1 ? '' : p.c}n^2$ para todo $n ≥ N$.`, `Method A takes $${p.c === 1 ? '' : p.c}n^2$ steps and B takes $${p.a}^n$. Prove that from some point on B is **always** more expensive. First, the smallest $n$ from which the induction step works, that is, $(n + 1)^2 ≤ ${p.a} n^2$. Then the smallest $N$ that serves as a base: $${p.a}^n > ${p.c === 1 ? '' : p.c}n^2$ for every $n ≥ N$.`),
      campos: [{ id: 'p', t: 'num', rot: B('O passo funciona a partir de $n =$', 'The step works from $n =$') }, { id: 'b', t: 'num', rot: B('$N$', '$N$') }],
      certo: p => ({ p: passo(p.a), b: base(p) }),
      erros: p => [
        ...(vale(p.a, p.c, 1) ? [{ c: 'b', v: 1, fb: B('Em $n = 1$ a desigualdade vale por acaso e logo depois falha. O $N$ precisa servir para todos os seguintes.', 'At $n = 1$ the inequality holds by accident and fails soon after. $N$ must work for all the following ones.') }] : []),
        { c: 'b', v: base(p) - 1, fb: B(`Com esse $n$: $${p.a}^${base(p) - 1} = ${p.a ** (base(p) - 1)}$ e $${p.c}*${base(p) - 1}^2 = ${p.c * (base(p) - 1) ** 2}$. Ainda não passou.`, `With that $n$: $${p.a}^${base(p) - 1} = ${p.a ** (base(p) - 1)}$ and $${p.c}*${base(p) - 1}^2 = ${p.c * (base(p) - 1) ** 2}$. Not above yet.`) },
        ...(passo(p.a) === base(p) ? [] : [{ c: 'b', v: passo(p.a), fb: B('Esse é o ponto em que o passo começa a funcionar. A base também precisa ser verdadeira, e aí ela ainda não é.', 'That is where the step starts working. The base must be true as well, and there it is not yet.') }]),
      ],
      dicas: p => [
        B('São duas perguntas separadas. Para o passo, teste $n = 1, 2, 3$ na desigualdade dada. Para a base, faça uma tabela das duas funções.', 'These are two separate questions. For the step, test $n = 1, 2, 3$ in the given inequality. For the base, make a table of both functions.'),
        B(`O passo diz: se $${p.a}^n > ${p.c}n^2$, multiplico por ${p.a} e obtenho $${p.a}^(n + 1) > ${p.a}*${p.c}n^2 ≥ ${p.c}(n + 1)^2$. A última parte é a que exige $n$ grande.`, `The step says: if $${p.a}^n > ${p.c}n^2$, multiply by ${p.a} to get $${p.a}^(n + 1) > ${p.a}*${p.c}n^2 ≥ ${p.c}(n + 1)^2$. The last part is what needs a large $n$.`),
        B(`O passo funciona a partir de ${passo(p.a)}. Compare as funções em ${base(p) - 1} e ${base(p)}.`, `The step works from ${passo(p.a)}. Compare the functions at ${base(p) - 1} and ${base(p)}.`),
      ],
      concluir: p => B(`Uma base verdadeira em ${base(p)} e um passo que vale dali em diante: pronto para todos os $n$ seguintes. Trocar ${p.c} por um número mil vezes maior só empurra a base um pouco. O Octopus.alg usa esse fato para comparar algoritmos.`, `A true base at ${base(p)} and a step that holds from there on: done for every later $n$. Replacing ${p.c} with a number a thousand times larger only pushes the base a little. Octopus.alg uses this fact to compare algorithms.`),
    },
    {
      id: 'quebradas',
      titulo: B('Onde a escada quebra', 'Where the ladder breaks'),
      gerar: r => ({ c: r.int(1, 12), k: r.um([2, 3]) }),
      pedido: p => B(`Duas provas passaram pela revisão. A primeira diz que $n^2 + n + ${p.c}$ é **par** para todo $n ≥ 1$. Calcule $P(n + 1) - P(n)$ e diga o que há com ela. A segunda “prova” que todos os peixes têm a mesma cor: um peixe tem a cor dele; e num grupo de $n + 1$, tiro o primeiro e os $n$ restantes têm a mesma cor, tiro o último e os $n$ restantes também, e **os peixes do meio** ligam os dois grupos. Para qual $n$ esse passo falha?`, `Two proofs got past review. The first says $n^2 + n + ${p.c}$ is **even** for every $n ≥ 1$. Compute $P(n + 1) - P(n)$ and say what is going on. The second “proves” that all fish have the same colour: one fish has its own colour; and in a group of $n + 1$, I remove the first and the other $n$ share a colour, I remove the last and the other $n$ do too, and **the fish in the middle** link the two groups. For which $n$ does this step fail?`),
      campos: [
        { id: 'd', t: 'expr', vars: ['n'], rot: B('$P(n + 1) - P(n)$', '$P(n + 1) - P(n)$') },
        { id: 'q', t: 'op', rot: B('A primeira prova', 'The first proof'), ops: [['ok', B('está completa: base e passo valem', 'is complete: base and step hold')], ['base', B('tem passo certo e base falsa', 'has a correct step and a false base')], ['passo', B('tem base certa e passo falso', 'has a correct base and a false step')]] },
        { id: 'n', t: 'num', rot: B('O passo dos peixes falha em $n =$', 'The fish step fails at $n =$') },
      ],
      certo: p => ({ d: '2n+2', q: p.c % 2 ? 'base' : 'ok', n: 1 }),
      erros: p => [
        { c: 'd', v: `2n+2+${p.c}`, fb: B(`O ${p.c} aparece nos dois e some na subtração.`, `The ${p.c} appears in both and cancels in the subtraction.`) },
        { c: 'd', v: '2n+1', fb: B('Essa é a diferença só dos quadrados. O termo $n$ também cresce 1.', 'That is the difference of the squares alone. The $n$ term also grows by 1.') },
        { c: 'q', v: p.c % 2 ? 'ok' : 'base', fb: B(`Calcule o caso $n = 1$: $1 + 1 + ${p.c} = ${2 + p.c}$. É par?`, `Work out the case $n = 1$: $1 + 1 + ${p.c} = ${2 + p.c}$. Is it even?`) },
        { c: 'q', v: 'passo', fb: B('A diferença $2n + 2$ é par, então somar não muda a paridade: o passo está certo.', 'The difference $2n + 2$ is even, so adding it does not change parity: the step is correct.') },
        { c: 'n', v: 2, fb: B('Com $n = 2$ o grupo tem três peixes, e o do meio está nos dois subgrupos. Quando não há ninguém no meio?', 'With $n = 2$ the group has three fish, and the middle one is in both subgroups. When is there nobody in the middle?') },
        { c: 'n', v: 0, fb: B('O passo começa em $n = 1$, a base. Desenhe os dois subgrupos nesse caso.', 'The step starts at $n = 1$, the base. Draw both subgroups in that case.') },
      ],
      dicas: p => [
        B('Confira as duas metades de cada prova separadamente: a base é verdadeira? O passo vale para todo $n$, inclusive o primeiro?', 'Check the two halves of each proof separately: is the base true? Does the step hold for every $n$, including the first?'),
        B(`$(n + 1)^2 + (n + 1) - n^2 - n = 2n + 2$. Agora calcule $P(1) = 2 + ${p.c}$.`, `$(n + 1)^2 + (n + 1) - n^2 - n = 2n + 2$. Now compute $P(1) = 2 + ${p.c}$.`),
        B('Nos peixes, passe de 1 para 2: tiro o primeiro e sobra o segundo; tiro o último e sobra o primeiro. Quem está nos dois grupos?', 'For the fish, go from 1 to 2: remove the first and the second is left; remove the last and the first is left. Who is in both groups?'),
      ],
      concluir: p => p.c % 2 ? B(`Com ${p.c}, a expressão é **sempre ímpar**: o passo carrega a paridade, seja ela qual for. Sem base, a indução não prova nada. E nos peixes basta um degrau quebrado, de 1 para 2, para ninguém subir.`, `With ${p.c} the expression is **always odd**: the step carries the parity, whatever it is. Without a base, induction proves nothing. And for the fish, one broken rung, from 1 to 2, is enough to stop anyone climbing.`) : B('A primeira estava certa: revisar também é reconhecer o que está bom. Nos peixes basta um degrau quebrado, de 1 para 2, para ninguém subir.', 'The first one was right: reviewing also means recognising what is sound. For the fish, one broken rung, from 1 to 2, is enough to stop anyone climbing.'),
    },
    {
      id: 'divisivel',
      titulo: B('Escreva a prova', 'Write the proof'),
      gerar: r => ({ a: r.int(5, 12), d: 0 }),
      pedido: p => B(`Um protocolo só funciona se $${p.a}^n - 1$ for múltiplo de ${p.a - 1} para **todo** $n ≥ 1$. Monte a prova por indução, com a razão de cada linha. Há linhas que parecem boas e não servem.`, `A protocol only works if $${p.a}^n - 1$ is a multiple of ${p.a - 1} for **every** $n ≥ 1$. Build the proof by induction, with the reason for each line. Some lines look good and do not work.`),
      prova: p => { const a = p.a, d = p.a - 1; return {
        razoes: [['calc', B('conta direta com um número', 'direct calculation with a number')], ['hip', B('hipótese de indução', 'induction hypothesis')], ['alg', B('conta: reescrita com letras', 'algebra: rewriting with letters')], ['mult', B('soma de múltiplos é múltiplo', 'a sum of multiples is a multiple')], ['ind', B('princípio da indução', 'principle of induction')]],
        linhas: [
          { id: 'b', tx: B(`Para $n = 1$: $${a}^1 - 1 = ${d}$, que é múltiplo de ${d}.`, `For $n = 1$: $${a}^1 - 1 = ${d}$, which is a multiple of ${d}.`), razao: 'calc' },
          { id: 'h', tx: B(`Suponha que, para um certo $n ≥ 1$, $${a}^n - 1$ seja múltiplo de ${d}.`, `Suppose that, for a certain $n ≥ 1$, $${a}^n - 1$ is a multiple of ${d}.`), razao: 'hip' },
          { id: 'x', tx: B(`Suponha que $${a}^n - 1$ seja múltiplo de ${d} para todo $n$.`, `Suppose $${a}^n - 1$ is a multiple of ${d} for every $n$.`), falsa: B('Essa linha supõe a conclusão inteira. A hipótese vale para **um** $n$ qualquer, e o passo leva ao seguinte.', 'That line assumes the whole conclusion. The hypothesis is for **one** arbitrary $n$, and the step leads to the next.') },
          { id: 'c', tx: B(`Vale $${a}^(n + 1) - 1 = ${a}(${a}^n - 1) + ${d}$.`, `We have $${a}^(n + 1) - 1 = ${a}(${a}^n - 1) + ${d}$.`), razao: 'alg' },
          { id: 'y', tx: B(`Vale $${a}^(n + 1) - 1 = ${a}(${a}^n - 1)$.`, `We have $${a}^(n + 1) - 1 = ${a}(${a}^n - 1)$.`), falsa: B(`Distribua: $${a}(${a}^n - 1) = ${a}^(n + 1) - ${a}$, e não $- 1$. Falta um pedaço.`, `Expand: $${a}(${a}^n - 1) = ${a}^(n + 1) - ${a}$, not $- 1$. A piece is missing.`) },
          { id: 'm', tx: B(`As duas parcelas são múltiplas de ${d}, então $${a}^(n + 1) - 1$ também é.`, `Both terms are multiples of ${d}, so $${a}^(n + 1) - 1$ is too.`), usa: ['h', 'c'], razao: 'mult', fbRazao: B('A hipótese garante só a primeira parcela. O que permite juntar as duas e concluir sobre a soma?', 'The hypothesis covers only the first term. What allows you to join both and conclude about the sum?') },
          { id: 'z', tx: B('Base e passo valem: a afirmação é verdadeira para todo $n ≥ 1$.', 'Base and step hold: the claim is true for every $n ≥ 1$.'), usa: ['b', 'm'], razao: 'ind' },
        ],
      }; },
      dicas: p => [
        B('Uma prova por indução tem quatro partes: base, hipótese, passo e conclusão.', 'A proof by induction has four parts: base, hypothesis, step and conclusion.'),
        B(`No passo, faça $${p.a}^n - 1$ aparecer dentro de $${p.a}^(n + 1) - 1$. Some e tire o que for preciso.`, `In the step, make $${p.a}^n - 1$ appear inside $${p.a}^(n + 1) - 1$. Add and remove whatever you need.`),
        B(`$${p.a}^(n + 1) - 1 = ${p.a}(${p.a}^n - 1) + ${p.a - 1}$. A hipótese cuida da primeira parcela, e a segunda é o próprio ${p.a - 1}.`, `$${p.a}^(n + 1) - 1 = ${p.a}(${p.a}^n - 1) + ${p.a - 1}$. The hypothesis handles the first term, and the second is ${p.a - 1} itself.`),
      ],
      concluir: p => B(`Traduzido para restos: $${p.a} ≡ 1$ na divisão por ${p.a - 1}, então $${p.a}^n ≡ 1$. A missão dos restos usa essa ideia em cifras.`, `In terms of remainders: $${p.a} ≡ 1$ when dividing by ${p.a - 1}, so $${p.a}^n ≡ 1$. The remainders mission uses this idea in ciphers.`),
    },
    {
      id: 'troco',
      titulo: B('O caixa que paga tudo', 'The till that pays anything'),
      gerar: r => { const p = r.int(3, 7), q = r.int(p + 1, 13), N = (p - 1) * (q - 1); return { p, q, N, T: N + r.int(3, 20) }; },
      vale: p => mdcN(p.p, p.q) === 1 && p.N > p.q,
      pedido: p => B(`Um caixa só tem fichas de ${p.p} e de ${p.q}. Ache o menor $N$ tal que **todo** valor inteiro a partir de $N$ pode ser pago. Diga quantos casos-base seguidos a indução precisa, se o passo é “pago $n - ${p.p}$ e ponho mais uma ficha de ${p.p}”. E mostre como pagar ${p.T}.`, `A till only has tokens of ${p.p} and ${p.q}. Find the smallest $N$ such that **every** whole amount from $N$ on can be paid. Say how many consecutive base cases the induction needs if the step is “pay $n - ${p.p}$ and add one more ${p.p} token”. And show how to pay ${p.T}.`),
      campos: p => [{ id: 'N', t: 'num', rot: B('$N$', '$N$') }, { id: 'k', t: 'num', rot: B('Casos-base necessários', 'Base cases needed') }, { id: 't', t: 'vet', n: 2, rot: B(`Fichas de ${p.p} e de ${p.q} para pagar ${p.T}`, `Tokens of ${p.p} and of ${p.q} to pay ${p.T}`) }],
      livres: ['t'],
      certo: p => ({ N: p.N, k: p.p, t: paga(p.p, p.q, p.T) }),
      erros: p => [
        { c: 'N', v: p.N - 1, fb: B(`${p.N - 1} é justamente o último valor impossível. O $N$ é o primeiro a partir do qual nada falha.`, `${p.N - 1} is exactly the last impossible amount. $N$ is the first one from which nothing fails.`) },
        { c: 'N', v: p.p * p.q, fb: B('A partir daí funciona, mas existe um $N$ menor. Marque numa lista os valores que dá para pagar.', 'It works from there on, but a smaller $N$ exists. Mark the payable amounts on a list.') },
        { c: 'k', v: 1, fb: B(`O passo volta ${p.p} valores, não um. Com uma base só, você alcança $N$, $N + ${p.p}$, $N + ${2 * p.p}$ e pula os outros.`, `The step goes back ${p.p} amounts, not one. With a single base you reach $N$, $N + ${p.p}$, $N + ${2 * p.p}$ and skip the rest.`) },
        { c: 'k', v: p.q, fb: B(`O passo dado usa a ficha de ${p.p}. É ela que diz quantos valores seguidos precisam estar garantidos.`, `The given step uses the ${p.p} token. That is what tells how many consecutive amounts must be guaranteed.`) },
      ],
      conferir: (p, v) => {
        const [x, y] = v.t;
        if (![x, y].every(q => Number.isInteger(q) && q >= 0)) return { c: 't', fb: B('Quantidades de fichas são inteiros, e nenhuma pode ser negativa.', 'Token counts are whole numbers, and none can be negative.') };
        const s = p.p * x + p.q * y;
        return s === p.T ? null : { c: 't', fb: p.q * x + p.p * y === p.T ? B('Os números estão trocados: o primeiro é a quantidade da ficha menor.', 'The numbers are swapped: the first is the count of the smaller token.') : B(`Isso soma ${s}, e o valor pedido é ${p.T}.`, `That adds up to ${s}, and the amount asked is ${p.T}.`) };
      },
      dicas: p => [
        B(`Faça a lista dos valores que dá para pagar e procure ${p.p} seguidos.`, `List the payable amounts and look for ${p.p} in a row.`),
        B(`Com ${p.p} valores seguidos garantidos, cada valor seguinte é um deles mais fichas de ${p.p}. Por isso são ${p.p} bases.`, `With ${p.p} consecutive amounts guaranteed, every later one is one of them plus ${p.p} tokens. That is why there are ${p.p} bases.`),
        B(`O maior valor impossível é $${p.p}*${p.q} - ${p.p} - ${p.q} = ${p.N - 1}$. Para pagar ${p.T}, tire fichas de ${p.q} até sobrar um múltiplo de ${p.p}.`, `The largest impossible amount is $${p.p}*${p.q} - ${p.p} - ${p.q} = ${p.N - 1}$. To pay ${p.T}, remove ${p.q} tokens until a multiple of ${p.p} is left.`),
      ],
      concluir: p => B(`$N = (${p.p} - 1)(${p.q} - 1) = ${p.N}$. Se as fichas tivessem um divisor comum, como 4 e 6, nenhum $N$ serviria: metade dos valores ficaria impossível para sempre.`, `$N = (${p.p} - 1)(${p.q} - 1) = ${p.N}$. If the tokens shared a divisor, like 4 and 6, no $N$ would work: half of the amounts would stay impossible forever.`),
    },
  ],
  fecho: {
    limites: B('A indução prova, mas não descobre: a fórmula precisa vir de outro lugar, de um padrão ou de uma conta. E ela só fala de inteiros, um degrau de cada vez.', 'Induction proves, but it does not discover: the formula has to come from elsewhere, from a pattern or a calculation. And it only speaks about integers, one rung at a time.'),
    trabalho: B('É a justificativa por trás de laços e funções recursivas: a base é o caso inicial, o passo é uma volta do laço. Quem revisa código assim acha o caso inicial esquecido antes do cliente.', 'It is the justification behind loops and recursive functions: the base is the initial case, the step is one turn of the loop. Reviewing code this way finds the forgotten initial case before the client does.'),
    ponte: B('Para usar provas em algoritmos e recursão, siga para o Octopus.alg.', 'To use proofs in algorithms and recursion, head to Octopus.alg.'),
  },
};
