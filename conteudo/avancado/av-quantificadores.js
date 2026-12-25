import { B, faixa } from './_base.js';
import { mdcN, mod } from '../../js/jogo/avancado/algebra.js';

const VF = [['v', B('verdadeira', 'true')], ['f', B('falsa', 'false')]];
const vf = x => (x ? 'v' : 'f');
const frases = R => ({
  p1: R.every(l => l.some(Boolean)), p2: R.some(l => l.every(Boolean)),
  p3: R[0].every((_, j) => R.some(l => l[j])), p4: R[0].some((_, j) => R.every(l => l[j])),
});

export default {
  id: 'av-quantificadores', estrato: 'provas', mundo: 2, quem: 'delta', minutos: 45,
  titulo: B('Para todo, existe e o contraexemplo', 'For all, there exists and the counterexample'),
  resumo: B('Ler e negar frases com quantificadores, achar contraexemplos e provar por contradição.', 'Reading and negating quantified sentences, finding counterexamples and proving by contradiction.'),
  caso: [
    B('O contrato de uma rede de boias diz: “existe um barco que alcança qualquer boia”. O fornecedor entregou outra coisa: para cada boia, algum barco chega lá. No dia em que só um barco pôde sair, três boias ficaram sem socorro.', 'The contract for a buoy network says: “there is a boat that reaches every buoy”. The supplier delivered something else: for each buoy, some boat gets there. On the day only one boat could sail, three buoys were left without help.'),
    B('As duas frases usam as mesmas palavras em ordem diferente e prometem coisas diferentes. Saber ler, negar e derrubar frases assim é o que separa “testei e funcionou” de “funciona sempre”.', 'Both sentences use the same words in a different order and promise different things. Reading, negating and breaking such sentences is what separates “I tested it and it worked” from “it always works”.'),
  ],
  ideia: [
    B('$∀ x$ se lê “para todo $x$” e $∃ x$ se lê “existe $x$”. Uma frase com $∀$ cai com **um** contraexemplo. Uma frase com $∃$ se prova com **um** exemplo.', '$∀ x$ reads “for every $x$” and $∃ x$ reads “there exists $x$”. A sentence with $∀$ falls to **one** counterexample. A sentence with $∃$ is proved by **one** example.'),
    B('**A ordem é a ordem das jogadas.** Em $∀ y ∃ x$, alguém escolhe $y$ primeiro, e você responde com um $x$ que pode depender dele. Em $∃ x ∀ y$, você se compromete com um $x$ antes, e ele precisa servir para todos. A segunda é mais forte: quem a cumpre cumpre a primeira.', '**The order is the order of play.** In $∀ y ∃ x$, someone picks $y$ first and you answer with an $x$ that may depend on it. In $∃ x ∀ y$, you commit to an $x$ first, and it must work for everyone. The second is stronger: whoever meets it meets the first.'),
    B('**Negar é trocar e entrar.** Dizer que “todo $x$ cumpre” é falso é dizer que algum $x$ não cumpre: $$¬ (∀ x P(x)) ⇔ ∃ x ¬ P(x)$$ A negação de $<$ é $≥$, com o igual junto. Esquecer o igual é o erro mais comum.', '**Negating means swapping and moving in.** Saying “every $x$ complies” is false means some $x$ does not: $$¬ (∀ x P(x)) ⇔ ∃ x ¬ P(x)$$ The negation of $<$ is $≥$, equality included. Forgetting the equality is the most common mistake.'),
    B('**Prova por contradição.** Para provar $P$, suponha que $P$ é falsa e siga as consequências. Se elas chegam a algo impossível, a suposição não se sustenta, e $P$ é verdadeira.', '**Proof by contradiction.** To prove $P$, suppose $P$ is false and follow the consequences. If they reach something impossible, the assumption cannot stand, and $P$ is true.'),
  ],
  exemplo: {
    titulo: B('“Todo número $x$ real cumpre $x^2 ≥ x$”', '“Every real number $x$ satisfies $x^2 ≥ x$”'),
    passos: [
      B('Testo alguns: $2^2 ≥ 2$, $(-3)^2 ≥ -3$, $1 ≥ 1$. Parece verdade, mas testes não provam um $∀$.', 'I test a few: $2^2 ≥ 2$, $(-3)^2 ≥ -3$, $1 ≥ 1$. It looks true, but tests do not prove a $∀$.'),
      B('Nego a frase: existe $x$ com $x^2 < x$. O sinal $≥$ virou $<$.', 'I negate the sentence: there is an $x$ with $x^2 < x$. The sign $≥$ became $<$.'),
      B('Resolvo $x^2 - x < 0$, isto é, $x (x - 1) < 0$: os dois fatores precisam ter sinais opostos, então $0 < x < 1$.', 'I solve $x^2 - x < 0$, that is, $x (x - 1) < 0$: the two factors need opposite signs, so $0 < x < 1$.'),
      B('Um exemplo basta: $x = 0.5$ dá $0.25 < 0.5$. A frase é falsa, e agora sei todos os lugares em que ela falha: o intervalo aberto $0 < x < 1$.', 'One example is enough: $x = 0.5$ gives $0.25 < 0.5$. The sentence is false, and now I know every place where it fails: the open interval $0 < x < 1$.'),
    ],
  },
  exercicios: [
    {
      id: 'cobertura',
      titulo: B('Quem alcança quem', 'Who reaches whom'),
      gerar: r => ({ R: faixa(4, () => faixa(5, () => (r.f() < .58 ? 1 : 0))), extra: r.int(0, 3), modo: r.int(0, 3) }),
      vale: p => { const f = Object.values(frases(p.R)).filter(Boolean).length, t = p.R.filter(l => l.every(Boolean)).length, s = p.R.filter(l => l.some(Boolean)).length; return f >= 1 && f <= 3 && t !== s && (p.modo < 2 ? !frases(p.R).p2 && frases(p.R).p3 : frases(p.R).p4 || frases(p.R).p2); },
      pedido: () => B('A tabela marca com 1 as boias que cada barco alcança. Seja $A(x, y)$ a frase “o barco $x$ alcança a boia $y$”. Conte os barcos que cumprem $∀ y A(x, y)$ e julgue as quatro frases.', 'The table marks with 1 the buoys each boat reaches. Let $A(x, y)$ be the sentence “boat $x$ reaches buoy $y$”. Count the boats that satisfy $∀ y A(x, y)$ and judge the four sentences.'),
      tabela: p => ({ cab: [B('Barco', 'Boat'), ...faixa(5, j => B(`Boia ${j + 1}`, `Buoy ${j + 1}`))], linhas: p.R.map((l, i) => [String(i + 1), ...l.map(String)]) }),
      campos: [
        { id: 'n', t: 'num', rot: B('Barcos com $∀ y A(x, y)$', 'Boats with $∀ y A(x, y)$') },
        { id: 'p1', t: 'op', rot: B('$∀ x ∃ y A(x, y)$', '$∀ x ∃ y A(x, y)$'), ops: VF }, { id: 'p2', t: 'op', rot: B('$∃ x ∀ y A(x, y)$', '$∃ x ∀ y A(x, y)$'), ops: VF },
        { id: 'p3', t: 'op', rot: B('$∀ y ∃ x A(x, y)$', '$∀ y ∃ x A(x, y)$'), ops: VF }, { id: 'p4', t: 'op', rot: B('$∃ y ∀ x A(x, y)$', '$∃ y ∀ x A(x, y)$'), ops: VF },
      ],
      certo: p => { const f = frases(p.R); return { n: p.R.filter(l => l.every(Boolean)).length, p1: vf(f.p1), p2: vf(f.p2), p3: vf(f.p3), p4: vf(f.p4) }; },
      erros: p => { const f = frases(p.R), o = x => vf(!x); return [
        { c: 'n', v: p.R.filter(l => l.some(Boolean)).length, fb: B('Você contou os barcos que alcançam **alguma** boia. O $∀ y$ exige a linha inteira de 1.', 'You counted the boats that reach **some** buoy. The $∀ y$ requires a whole row of 1s.') },
        { c: 'p1', v: o(f.p1), fb: B('Aqui cada barco é testado: percorra as linhas. Toda linha tem pelo menos um 1?', 'Here every boat is tested: go through the rows. Does each row have at least one 1?') },
        { c: 'p2', v: o(f.p2), fb: B('Aqui um único barco precisa servir para todas as boias. Procure uma linha só de 1.', 'Here a single boat must serve every buoy. Look for one row made only of 1s.') },
        { c: 'p3', v: o(f.p3), fb: B('Agora quem é testada é a boia: percorra as colunas. O barco pode mudar de uma coluna para outra.', 'Now the buoy is tested: go through the columns. The boat may change from one column to the next.') },
        { c: 'p4', v: o(f.p4), fb: B('Procure uma única boia que todos os barcos alcancem: uma coluna só de 1.', 'Look for a single buoy that every boat reaches: a column made only of 1s.') },
      ]; },
      dicas: () => [
        B('A primeira letra é escolhida primeiro. Leia a frase como um jogo de duas jogadas.', 'The first letter is chosen first. Read the sentence as a two-move game.'),
        B('Barcos são linhas, boias são colunas. $∀ x ∃ y$: cada linha tem um 1. $∀ y ∃ x$: cada coluna tem um 1.', 'Boats are rows, buoys are columns. $∀ x ∃ y$: each row has a 1. $∀ y ∃ x$: each column has a 1.'),
        B('$∃ x ∀ y$: há uma linha cheia. $∃ y ∀ x$: há uma coluna cheia. Uma linha cheia obriga toda coluna a ter um 1; o contrário não vale.', '$∃ x ∀ y$: there is a full row. $∃ y ∀ x$: there is a full column. A full row forces every column to have a 1; the converse fails.'),
      ],
      concluir: p => { const f = frases(p.R); return f.p2 ? B('Há um barco que alcança tudo, então a frase $∀ y ∃ x$ veio de graça: o mesmo barco responde a todas as boias.', 'One boat reaches everything, so the sentence $∀ y ∃ x$ came for free: the same boat answers every buoy.') : f.p3 ? B('É o caso do contrato: toda boia tem socorro, mas nenhum barco sozinho dá conta de todas.', 'This is the contract case: every buoy has help, but no single boat can handle them all.') : B('Alguma boia não tem socorro nenhum. Numa rede de servidores, seria um pedido que ninguém atende.', 'Some buoy has no help at all. In a server network, that would be a request nobody handles.'); },
    },
    {
      id: 'contraexemplos',
      titulo: B('Todos os lugares em que falha', 'Every place where it fails'),
      gerar: r => { const a = r.int(-5, 3), b = a + r.int(2, 6); return { a, b, estrito: r.f() < .5 }; },
      vale: p => p.a + p.b !== 0 && p.a * p.b !== 0,
      pedido: p => { const s = p.a + p.b, q = -p.a * p.b, rhs = `${s === 1 ? '' : s === -1 ? '-' : s}x ${q < 0 ? '-' : '+'} ${Math.abs(q)}`, o = p.estrito ? '>' : '≥'; return B(`Alguém afirma: $∀ x ∈ ℝ, x^2 ${o} ${rhs}$. Escolha a negação correta e escreva o intervalo com **todos** os contraexemplos.`, `Someone claims: $∀ x ∈ ℝ, x^2 ${o} ${rhs}$. Choose the correct negation and write the interval of **all** the counterexamples.`); },
      figura: p => ({ x: [p.a - 3, p.b + 3], y: [Math.min(0, p.a * p.a, p.b * p.b) - 3, Math.max(p.a * p.a, p.b * p.b) + 8], desc: B('A parábola x² e a reta do outro lado da desigualdade.', 'The parabola x² and the line on the other side of the inequality.'), itens: [{ k: 'curva', f: x => x * x, cor: 'ouro' }, { k: 'curva', f: x => (p.a + p.b) * x - p.a * p.b, cor: 'mar' }] }),
      campos: p => [
        { id: 'neg', t: 'op', rot: B('Negação', 'Negation'), ops: [['a', p.estrito ? B('existe $x$ em que o lado esquerdo é menor ou igual', 'there is an $x$ where the left side is less than or equal') : B('existe $x$ em que o lado esquerdo é menor', 'there is an $x$ where the left side is smaller')], ['b', p.estrito ? B('existe $x$ em que o lado esquerdo é menor', 'there is an $x$ where the left side is smaller') : B('existe $x$ em que o lado esquerdo é menor ou igual', 'there is an $x$ where the left side is less than or equal')], ['c', B('para todo $x$, o lado esquerdo é menor ou igual', 'for every $x$, the left side is less than or equal')]] },
        { id: 'i', t: 'int', rot: B('Contraexemplos', 'Counterexamples') },
      ],
      certo: p => ({ neg: 'a', i: p.estrito ? `[${p.a}; ${p.b}]` : `]${p.a}; ${p.b}[` }),
      aceita: p => [{ i: p.estrito ? `${p.a} ≤ x ≤ ${p.b}` : `${p.a} < x < ${p.b}` }],
      erros: p => [
        { c: 'neg', v: 'c', fb: B('Para derrubar um “para todo” basta um caso. A negação começa com “existe”.', 'One case is enough to break a “for every”. The negation starts with “there is”.') },
        { c: 'neg', v: 'b', fb: p.estrito ? B('A frase original exige maior. O empate também a descumpre, então ele entra na negação.', 'The original sentence demands greater. A tie breaks it too, so the tie belongs in the negation.') : B('A frase original aceita o empate. Ele não a descumpre, então fica fora da negação.', 'The original sentence accepts a tie. A tie does not break it, so it stays out of the negation.') },
        { c: 'i', v: p.estrito ? `]-∞; ${p.a}] ∪ [${p.b}; +∞[` : `]-∞; ${p.a}[ ∪ ]${p.b}; +∞[`, fb: B('Esse é o lugar em que a afirmação vale. Teste um valor do meio.', 'That is where the claim holds. Test a value in the middle.') },
      ],
      dicas: p => [
        B('Escreva a negação com símbolos e passe tudo para um lado.', 'Write the negation in symbols and move everything to one side.'),
        B(`Fatore: a expressão vira $(x - (${p.a}))(x - (${p.b}))$. Quando esse produto é negativo?`, `Factor: the expression becomes $(x - (${p.a}))(x - (${p.b}))$. When is that product negative?`),
        B(`O produto é negativo entre ${p.a} e ${p.b}. Falta decidir as pontas: nelas há empate. O empate descumpre a frase original?`, `The product is negative between ${p.a} and ${p.b}. The ends are left to decide: there we have a tie. Does a tie break the original sentence?`),
      ],
      concluir: p => p.estrito ? B('As pontas entram: um empate já descumpre um “maior que”. Muitos erros de programa moram nessa diferença entre $<$ e $≤$.', 'The ends are included: a tie already breaks a “greater than”. Many program bugs live in this difference between $<$ and $≤$.') : B('As pontas ficam fora: num empate a frase original continua valendo. Muitos erros de programa moram nessa diferença entre $<$ e $≤$.', 'The ends stay out: at a tie the original sentence still holds. Many program bugs live in this difference between $<$ and $≤$.'),
    },
    {
      id: 'colisoes',
      titulo: B('Derrubar uma promessa', 'Breaking a promise'),
      gerar: r => ({ m: r.um([12, 14, 15, 16, 18, 20, 21, 24]), a: r.int(3, 11), b: r.int(1, 9) }),
      vale: p => { const g = mdcN(p.a, p.m); return g >= 2 && g <= 4 && p.b < p.m; },
      pedido: p => B(`A função $f(x) = (${p.a}x + ${p.b}) mod ${p.m}$ manda cada código de 0 a ${p.m - 1} para uma gaveta de 0 a ${p.m - 1}. Dizem que ela é **injetora** (códigos diferentes, gavetas diferentes) e **sobrejetora** (toda gaveta é usada). Derrube as duas: dê dois códigos que colidem e uma gaveta que fica vazia.`, `The function $f(x) = (${p.a}x + ${p.b}) mod ${p.m}$ sends each code from 0 to ${p.m - 1} to a drawer from 0 to ${p.m - 1}. They say it is **injective** (different codes, different drawers) and **surjective** (every drawer is used). Break both: give two codes that collide and one drawer that stays empty.`),
      campos: [{ id: 'par', t: 'vet', n: 2, rot: B('Dois códigos que colidem', 'Two codes that collide') }, { id: 'g', t: 'num', rot: B('Uma gaveta vazia', 'An empty drawer') }],
      livres: ['par', 'g'],
      certo: p => { const g = mdcN(p.a, p.m); return { par: [0, p.m / g], g: mod(p.b + 1, p.m) }; },
      falha: p => [{ par: [1, 1] }, { g: p.b }, { par: [0, p.m] }],
      conferir: (p, v) => {
        const f = x => mod(p.a * x + p.b, p.m), [x, y] = v.par, dentro = q => Number.isInteger(q) && q >= 0 && q < p.m;
        if (!dentro(x) || !dentro(y)) return { c: 'par', fb: B(`Os códigos são inteiros de 0 a ${p.m - 1}. Fora disso a função nem está definida.`, `Codes are integers from 0 to ${p.m - 1}. Outside that the function is not even defined.`) };
        if (x === y) return { c: 'par', fb: B('Um código sempre cai na própria gaveta. A colisão precisa de dois códigos **diferentes**.', 'A code always lands in its own drawer. A collision needs two **different** codes.') };
        if (f(x) !== f(y)) return { c: 'par', fb: B(`$f(${x}) = ${f(x)}$ e $f(${y}) = ${f(y)}$: não colidem. Que diferença entre os códigos faz ${p.a} vezes ela ser múltiplo de ${p.m}?`, `$f(${x}) = ${f(x)}$ and $f(${y}) = ${f(y)}$: no collision. Which difference between codes makes ${p.a} times it a multiple of ${p.m}?`) };
        if (!dentro(v.g)) return { c: 'g', fb: B(`As gavetas vão de 0 a ${p.m - 1}.`, `Drawers go from 0 to ${p.m - 1}.`) };
        const q = faixa(p.m, i => i).find(i => f(i) === v.g);
        return q === undefined ? null : { c: 'g', fb: B(`Essa gaveta é usada: $f(${q}) = ${v.g}$.`, `That drawer is used: $f(${q}) = ${v.g}$.`) };
      },
      dicas: p => { const g = mdcN(p.a, p.m); return [
        B('Calcule as primeiras gavetas, uma a uma, e veja o salto entre elas.', 'Compute the first drawers one by one and watch the jump between them.'),
        B(`Os dois números, ${p.a} e ${p.m}, são múltiplos de ${g}. Então todas as gavetas usadas deixam o mesmo resto na divisão por ${g}.`, `Both numbers, ${p.a} and ${p.m}, are multiples of ${g}. So every used drawer leaves the same remainder when divided by ${g}.`),
        B(`Códigos com diferença ${p.m / g} colidem. E só são usadas as gavetas com o mesmo resto de ${p.b} na divisão por ${g}.`, `Codes that differ by ${p.m / g} collide. And only drawers with the same remainder as ${p.b} when divided by ${g} are used.`),
      ]; },
      concluir: () => B('Num conjunto finito, de um tamanho para o mesmo tamanho, as duas promessas caem juntas: se dois códigos dividem uma gaveta, alguma outra sobra. É a casa dos pombos vista do outro lado.', 'On a finite set, from one size to the same size, both promises fall together: if two codes share a drawer, some other one is left over. It is the pigeonhole principle seen from the other side.'),
    },
    {
      id: 'tolerancia',
      titulo: B('Para todo erro, existe um ajuste', 'For every error, there is a setting'),
      gerar: r => ({ a: r.naoZero(-9, 9), b: r.int(-8, 8), x0: r.int(1, 6), c: r.int(2, 6), e: r.um([.5, .2, .1, .05]) }),
      vale: p => Math.abs(p.a) > 1,
      pedido: p => B(`Um sensor converte posição em leitura por $f(x) = ${p.a}x ${p.b < 0 ? '-' : '+'} ${Math.abs(p.b)}$. O cliente escolhe um erro $ε > 0$ e você responde com uma folga $δ > 0$ que garanta: sempre que $abs(x - ${p.x0}) < δ$, vale $abs(f(x) - f(${p.x0})) < ε$. Escreva $δ$ em função de $ε$ (use a letra E). Depois, para $g(x) = x^2$ perto de ${p.c} e erro ${p.e}, dê um número $δ$ que sirva e não desperdice: pelo menos metade da maior folga possível.`, `A sensor turns position into a reading by $f(x) = ${p.a}x ${p.b < 0 ? '-' : '+'} ${Math.abs(p.b)}$. The client picks an error $ε > 0$ and you answer with a margin $δ > 0$ that guarantees: whenever $abs(x - ${p.x0}) < δ$, we have $abs(f(x) - f(${p.x0})) < ε$. Write $δ$ in terms of $ε$ (use the letter E). Then, for $g(x) = x^2$ near ${p.c} and error ${p.e}, give a number $δ$ that works without waste: at least half of the largest possible margin.`),
      campos: [{ id: 'd', t: 'expr', vars: ['E'], dominio: { E: [.001, 3] }, rot: B('$δ$ em função de E', '$δ$ in terms of E') }, { id: 'q', t: 'num', rot: B('$δ$ para $x^2$', '$δ$ for $x^2$') }],
      livres: ['d', 'q'],
      certo: p => ({ d: `E/${Math.abs(p.a)}`, q: Math.floor(p.e / (2 * p.c + 1) * 1e4) / 1e4 }),
      aceita: p => [{ d: `E/${Math.abs(p.a) + 1}` }],
      falha: p => [{ d: 'E' }, { d: `${Math.abs(p.a)}E` }, { q: p.e }, { q: '0' }],
      conferir: (p, v, U) => {
        const a = Math.abs(p.a), es = [.0013, .02, .11, .7, 1, 2.9, 40], d = es.map(E => U.avaliar(v.d, { E }));
        if (d.some(x => !(x > 0))) return { c: 'd', fb: B('A folga precisa ser positiva para qualquer erro positivo. Confira o sinal: a inclinação entra em módulo.', 'The margin must be positive for any positive error. Check the sign: the slope enters as an absolute value.') };
        const i = d.findIndex((x, k) => x * a > es[k] * (1 + 1e-9));
        if (i >= 0) return { c: 'd', fb: U.pertoDe(d[i], es[i] * a) ? B('Está ao contrário: uma reta mais inclinada amplia a diferença, então a folga precisa **diminuir**.', 'It is the wrong way round: a steeper line magnifies the difference, so the margin must **shrink**.') : B(`Com erro ${es[i]}, sua folga deixa a leitura variar até ${Number((d[i] * a).toPrecision(3))}. É mais do que o cliente aceita.`, `With error ${es[i]}, your margin lets the reading vary by up to ${Number((d[i] * a).toPrecision(3))}. That is more than the client accepts.`) };
        const max = Math.sqrt(p.c * p.c + p.e) - p.c, q = v.q;
        if (!(q > 0)) return { c: 'q', fb: B('A folga precisa ser positiva: com zero, nenhum $x$ é permitido.', 'The margin must be positive: with zero, no $x$ is allowed.') };
        if (q > max * (1 + 1e-9)) { const x = Number((p.c + q * .999).toPrecision(5)); return { c: 'q', fb: B(`Contraexemplo: $x = ${x}$ está dentro da folga e dá $x^2 - ${p.c}^2 = ${Number((x * x - p.c * p.c).toPrecision(3))}$, acima de ${p.e}. Lembre que $x^2$ cresce com inclinação perto de ${2 * p.c} ali.`, `Counterexample: $x = ${x}$ is within the margin and gives $x^2 - ${p.c}^2 = ${Number((x * x - p.c * p.c).toPrecision(3))}$, above ${p.e}. Remember that $x^2$ rises with slope near ${2 * p.c} there.`) }; }
        return q < max / 2 ? { c: 'q', fb: B('Essa folga garante o erro, mas exige precisão demais do equipamento. Dá para pelo menos dobrar.', 'That margin guarantees the error but demands too much precision from the equipment. You can at least double it.') } : null;
      },
      dicas: p => [
        B('Calcule $f(x) - f(x_0)$: o termo fixo some e sobra a inclinação vezes a distância.', 'Compute $f(x) - f(x_0)$: the constant term cancels and the slope times the distance is left.'),
        B(`$abs(f(x) - f(${p.x0})) = ${Math.abs(p.a)} abs(x - ${p.x0})$. Para isso ficar abaixo de $ε$, a distância precisa ficar abaixo de quê?`, `$abs(f(x) - f(${p.x0})) = ${Math.abs(p.a)} abs(x - ${p.x0})$. For that to stay below $ε$, the distance must stay below what?`),
        B(`$δ = E/${Math.abs(p.a)}$. Para o quadrado: $abs(x^2 - ${p.c}^2) = abs(x - ${p.c}) abs(x + ${p.c})$, e perto de ${p.c} o segundo fator fica abaixo de ${2 * p.c + 1}. Divida ${p.e} por isso.`, `$δ = E/${Math.abs(p.a)}$. For the square: $abs(x^2 - ${p.c}^2) = abs(x - ${p.c}) abs(x + ${p.c})$, and near ${p.c} the second factor stays below ${2 * p.c + 1}. Divide ${p.e} by that.`),
      ],
      concluir: () => B('Isso é a definição de **continuidade** num ponto: $∀ ε > 0 ∃ δ > 0$ que serve para todo $x$ a menos de $δ$ do ponto. A ordem importa: o cliente escolhe o erro primeiro, e a sua resposta pode depender dele. É também o jeito de dimensionar a tolerância de um equipamento.', 'This is the definition of **continuity** at a point: $∀ ε > 0 ∃ δ > 0$ that works for every $x$ within $δ$ of the point. The order matters: the client picks the error first, and your answer may depend on it. It is also how equipment tolerances are set.'),
    },
    {
      id: 'irracional',
      titulo: B('Provar que ninguém consegue', 'Proving nobody can'),
      gerar: r => ({ p: r.um([2, 3, 5, 7, 11, 13]) }),
      pedido: p => B(`Um programa procura uma fração exatamente igual a $sqrt(${p.p})$ há três dias. Prove que ele nunca vai parar. Monte a prova: escolha as linhas que servem, ponha em ordem e diga por que cada uma vale. Há linhas falsas no meio.`, `A program has been looking for a fraction exactly equal to $sqrt(${p.p})$ for three days. Prove that it will never stop. Build the proof: pick the lines that work, put them in order and say why each holds. There are false lines among them.`),
      prova: p => ({
        razoes: [['sup', B('é a suposição que quero derrubar', 'it is the assumption I want to break')], ['alg', B('conta: a mesma operação dos dois lados', 'algebra: the same operation on both sides')], ['def', B('definição de “divide”', 'definition of “divides”')], ['primo', B(`${p.p} é primo: se divide um produto, divide um dos fatores`, `${p.p} is prime: if it divides a product, it divides one of the factors`)], ['contra', B('contradiz uma linha anterior', 'it contradicts an earlier line')]],
        linhas: [
          { id: 'h', tx: B(`Suponha $sqrt(${p.p}) = a/b$, com $a$ e $b$ inteiros positivos sem fator comum maior que 1.`, `Suppose $sqrt(${p.p}) = a/b$, with $a$ and $b$ positive integers sharing no factor above 1.`), razao: 'sup' },
          { id: 'q', tx: B(`Então $a^2 = ${p.p} b^2$.`, `Then $a^2 = ${p.p} b^2$.`), usa: ['h'], razao: 'alg' },
          { id: 'x', tx: B(`Tirando a raiz, $a = ${p.p} b$.`, `Taking the root, $a = ${p.p} b$.`), falsa: B(`A raiz de $${p.p} b^2$ é $sqrt(${p.p}) b$, e $sqrt(${p.p})$ não é ${p.p}. Essa linha é falsa.`, `The root of $${p.p} b^2$ is $sqrt(${p.p}) b$, and $sqrt(${p.p})$ is not ${p.p}. That line is false.`) },
          { id: 'd', tx: B(`Logo ${p.p} divide $a^2$.`, `So ${p.p} divides $a^2$.`), usa: ['q'], razao: 'def' },
          { id: 'a', tx: B(`Logo ${p.p} divide $a$.`, `So ${p.p} divides $a$.`), usa: ['d'], razao: 'primo', fbRazao: B(`Dividir $a^2$ não basta sozinho: 4 divide $6^2$ e não divide 6. O que ${p.p} tem de especial?`, `Dividing $a^2$ is not enough by itself: 4 divides $6^2$ and does not divide 6. What is special about ${p.p}?`) },
          { id: 'c', tx: B(`Escrevendo $a = ${p.p} c$, a conta dá $${p.p} c^2 = b^2$.`, `Writing $a = ${p.p} c$, the algebra gives $${p.p} c^2 = b^2$.`), usa: ['q', 'a'], razao: 'alg' },
          { id: 'b', tx: B(`Então ${p.p} divide $b^2$ e, por isso, divide $b$.`, `Then ${p.p} divides $b^2$ and therefore divides $b$.`), usa: ['c'], razao: 'primo' },
          { id: 'y', tx: B('Como a fração existe, a busca acaba depois de testar denominadores suficientes.', 'Since the fraction exists, the search ends after testing enough denominators.'), falsa: B('Isso usa a existência da fração como fato. Ela é só a suposição que a prova vai derrubar.', 'That uses the existence of the fraction as a fact. It is only the assumption the proof will break.') },
          { id: 'z', tx: B(`Agora ${p.p} é fator comum de $a$ e $b$, o que é impossível. Não existe tal fração.`, `Now ${p.p} is a common factor of $a$ and $b$, which is impossible. No such fraction exists.`), usa: ['h', 'a', 'b'], razao: 'contra' },
        ],
      }),
      dicas: p => [
        B('Comece supondo que a fração existe, na forma mais simplificada possível. Onde isso vai doer?', 'Start by supposing the fraction exists, in lowest terms. Where will that hurt?'),
        B(`Eleve ao quadrado, tire o denominador e veja quem ${p.p} divide. O objetivo é mostrar que ${p.p} divide os dois, $a$ e $b$.`, `Square it, clear the denominator and see what ${p.p} divides. The goal is to show that ${p.p} divides both $a$ and $b$.`),
        B(`Ordem: suposição, quadrado, ${p.p} divide $a^2$, divide $a$, troca $a = ${p.p} c$, divide $b$, contradição.`, `Order: assumption, squaring, ${p.p} divides $a^2$, divides $a$, substitute $a = ${p.p} c$, divides $b$, contradiction.`),
      ],
      concluir: p => B(`Nenhuma quantidade de testes chegaria aqui: há infinitas frações. E a prova mostra onde ela depende de ${p.p} ser primo. Com 4, a linha “divide $a$” falha, e de fato $sqrt(4) = 2$.`, `No amount of testing would get here: there are infinitely many fractions. And the proof shows where it relies on ${p.p} being prime. With 4, the line “divides $a$” fails, and indeed $sqrt(4) = 2$.`),
    },
  ],
  fecho: {
    limites: B('Uma prova vale para as hipóteses escritas nela. Se o mundo real descumpre uma delas, a conclusão deixa de ser garantida. Confira as hipóteses antes de citar o teorema.', 'A proof holds for the assumptions written in it. If the real world breaks one of them, the conclusion is no longer guaranteed. Check the assumptions before quoting the theorem.'),
    trabalho: B('Escrever requisitos e contratos sem ambiguidade, revisar condições de borda, criar casos de teste que tentam derrubar uma promessa em vez de confirmá-la.', 'Writing requirements and contracts without ambiguity, reviewing edge conditions, creating test cases that try to break a promise instead of confirming it.'),
  },
};
