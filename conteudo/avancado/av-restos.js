import { B } from './_base.js';
import { mod, mdcN, potMod, inversoMod, primo } from '../../js/jogo/avancado/algebra.js';

const LETRAS = 'abcdefghijklmnopqrstuvwxyz';
const PALAVRAS = ['coral', 'atlas', 'radar', 'sonar', 'delta', 'motor', 'final', 'total', 'local', 'polar', 'axial', 'metro'];
const cifra = (w, a, b) => [...w].map(c => LETRAS[mod(a * LETRAS.indexOf(c) + b, 26)]).join('');

export default {
  id: 'av-restos', estrato: 'estrutura', mundo: 5, quem: 'delta', minutos: 50,
  titulo: B('Restos que voltam', 'Remainders that return'),
  resumo: B('Aritmética modular, potências gigantes, inverso por Euclides, uma cifra quebrada e uma chave pública.', 'Modular arithmetic, giant powers, Euclid’s inverse, a broken cipher and a public key.'),
  caso: [
    B('O submarino recebe ordens cifradas por rádio. Qualquer um pode escutar. A chave que **fecha** a mensagem é pública, está pintada no casco, e mesmo assim só o comandante consegue abrir. Como pode a chave de fechar não servir para abrir?', 'The submarine receives encrypted orders by radio. Anyone can listen. The key that **locks** the message is public, painted on the hull, and yet only the commander can open it. How can the locking key not work for unlocking?'),
    B('A resposta está em contas com restos, as mesmas do relógio. Somar e multiplicar é fácil. Desfazer uma potência, sem uma informação secreta, ninguém sabe fazer depressa.', 'The answer lies in arithmetic with remainders, the same as on a clock. Adding and multiplying is easy. Undoing a power, without a secret piece of information, is something nobody knows how to do fast.'),
  ],
  ideia: [
    B('$a ≡ b$ módulo $m$ quer dizer que $a$ e $b$ deixam o mesmo resto na divisão por $m$, ou seja, $m$ divide $a - b$. O resto vai de 0 a $m - 1$, também para negativos: $-3 ≡ 7$ módulo 10.', '$a ≡ b$ modulo $m$ means that $a$ and $b$ leave the same remainder when divided by $m$, that is, $m$ divides $a - b$. The remainder runs from 0 to $m - 1$, for negatives too: $-3 ≡ 7$ modulo 10.'),
    B('**Pode reduzir a qualquer momento.** Se $a = q m + r$, então $a b = q m b + r b$, e o primeiro pedaço é múltiplo de $m$. Trocar $a$ pelo resto dele não muda o resto do produto. Por isso dá para calcular $7^1000$ módulo 13 sem ver um número grande.', '**You may reduce at any time.** If $a = q m + r$, then $a b = q m b + r b$, and the first piece is a multiple of $m$. Replacing $a$ by its remainder does not change the remainder of the product. That is how you compute $7^1000$ modulo 13 without ever seeing a large number.'),
    B('**Dividir é multiplicar pelo inverso.** O inverso de $a$ é o $x$ com $a x ≡ 1$. Ele só existe quando $a$ e $m$ não têm fator comum. O algoritmo de Euclides o encontra escrevendo $1 = a x + m y$: módulo $m$, a segunda parcela some.', '**Dividing means multiplying by the inverse.** The inverse of $a$ is the $x$ with $a x ≡ 1$. It exists only when $a$ and $m$ share no factor. Euclid’s algorithm finds it by writing $1 = a x + m y$: modulo $m$, the second term vanishes.'),
    B('**Teorema de Euler.** Se $n = p q$, com $p$ e $q$ primos diferentes, e $a$ não tem fator comum com $n$, então $a^((p - 1)(q - 1)) ≡ 1$ módulo $n$. Os expoentes andam em círculo com esse tamanho: é o segredo da chave pública.', '**Euler’s theorem.** If $n = p q$, with $p$ and $q$ distinct primes, and $a$ shares no factor with $n$, then $a^((p - 1)(q - 1)) ≡ 1$ modulo $n$. Exponents go round in a circle of that size: this is the secret of the public key.'),
  ],
  exemplo: {
    titulo: B('O inverso de 7 módulo 26', 'The inverse of 7 modulo 26'),
    passos: [
      B('Euclides: $26 = 3*7 + 5$, depois $7 = 1*5 + 2$, depois $5 = 2*2 + 1$. O último resto é 1, então o inverso existe.', 'Euclid: $26 = 3*7 + 5$, then $7 = 1*5 + 2$, then $5 = 2*2 + 1$. The last remainder is 1, so the inverse exists.'),
      B('Volto de baixo para cima: $1 = 5 - 2*2$. Troco 2 por $7 - 5$: $1 = 3*5 - 2*7$.', 'I climb back up: $1 = 5 - 2*2$. I replace 2 with $7 - 5$: $1 = 3*5 - 2*7$.'),
      B('Troco 5 por $26 - 3*7$: $1 = 3*26 - 11*7$.', 'I replace 5 with $26 - 3*7$: $1 = 3*26 - 11*7$.'),
      B('Módulo 26 a primeira parcela some: $-11*7 ≡ 1$. O inverso é $-11 ≡ 15$.', 'Modulo 26 the first term vanishes: $-11*7 ≡ 1$. The inverse is $-11 ≡ 15$.'),
      B('Confiro: $7*15 = 105 = 4*26 + 1$. Certo.', 'I check: $7*15 = 105 = 4*26 + 1$. Correct.'),
    ],
  },
  exercicios: [
    {
      id: 'reduzir',
      titulo: B('Reduzir no meio do caminho', 'Reducing along the way'),
      gerar: r => ({ m: r.um([7, 9, 11, 12, 13, 17]), a: r.int(100, 999), b: r.int(100, 999), c: r.int(20, 95), d: r.int(1, 7), k: r.int(20, 90) }),
      vale: p => mod(p.a * p.b, p.m) > 1 && mod(-p.c, p.m) !== mod(p.c, p.m) && p.c % p.m !== 0 && p.k % 7,
      pedido: p => B(`Calcule o resto de $${p.a}*${p.b}$ na divisão por ${p.m} e o de $-${p.c}$ na divisão por ${p.m}. Depois: hoje é o dia ${p.d} da semana (1 é domingo, 7 é sábado). Que dia será daqui a ${p.k} dias?`, `Find the remainder of $${p.a}*${p.b}$ when divided by ${p.m} and that of $-${p.c}$ when divided by ${p.m}. Then: today is day ${p.d} of the week (1 is Sunday, 7 is Saturday). Which day will it be in ${p.k} days?`),
      campos: p => [{ id: 'q', t: 'num', mod: p.m, rot: B('Resto do produto', 'Remainder of the product') }, { id: 'n', t: 'num', mod: p.m, rot: B(`Resto de $-${p.c}$`, `Remainder of $-${p.c}$`) }, { id: 'w', t: 'num', rot: B('Dia da semana (1 a 7)', 'Day of the week (1 to 7)') }],
      certo: p => ({ q: mod(p.a * p.b, p.m), n: mod(-p.c, p.m), w: mod(p.d - 1 + p.k, 7) + 1 }),
      erros: p => [
        { c: 'q', v: mod(p.a, p.m) + mod(p.b, p.m), fb: B('Você somou os restos. No produto, os restos se multiplicam.', 'You added the remainders. In a product, remainders multiply.') },
        { c: 'n', v: p.c % p.m, fb: B(`Esse é o resto de ${p.c}. Para o negativo, some múltiplos de ${p.m} até sair um número entre 0 e ${p.m - 1}.`, `That is the remainder of ${p.c}. For the negative, add multiples of ${p.m} until you get a number between 0 and ${p.m - 1}.`) },
        ...(mod(p.d + p.k, 7) === 0 ? [{ c: 'w', v: 0, fb: B('Os dias vão de 1 a 7, e não de 0 a 6: aqui o resto 0 é o sétimo dia.', 'Days go from 1 to 7, not from 0 to 6: here remainder 0 is the seventh day.') }] : []),
      ],
      dicas: p => [
        B('Reduza cada fator antes de multiplicar.', 'Reduce each factor before multiplying.'),
        B(`$${p.a} ≡ ${p.a % p.m}$ e $${p.b} ≡ ${p.b % p.m}$ módulo ${p.m}. Para os dias, só importa o resto de ${p.k} por 7.`, `$${p.a} ≡ ${p.a % p.m}$ and $${p.b} ≡ ${p.b % p.m}$ modulo ${p.m}. For the days, only the remainder of ${p.k} by 7 matters.`),
        B(`$${p.a % p.m}*${p.b % p.m} = ${(p.a % p.m) * (p.b % p.m)}$. Para o negativo: $-${p.c} + ${p.m * Math.ceil(p.c / p.m)}$. E ${p.k} deixa resto ${p.k % 7} por 7.`, `$${p.a % p.m}*${p.b % p.m} = ${(p.a % p.m) * (p.b % p.m)}$. For the negative: $-${p.c} + ${p.m * Math.ceil(p.c / p.m)}$. And ${p.k} leaves remainder ${p.k % 7} by 7.`),
      ],
      concluir: p => B(`Cuidado no código: em Python, \`-${p.c} % ${p.m}\` dá ${mod(-p.c, p.m)}, como aqui. Em C, Java e JavaScript dá ${-(p.c % p.m) || 0}. Índices negativos em listas circulares quebram por isso.`, `Careful in code: in Python, \`-${p.c} % ${p.m}\` gives ${mod(-p.c, p.m)}, as here. In C, Java and JavaScript it gives ${-(p.c % p.m) || 0}. Negative indices in circular lists break because of this.`),
    },
    {
      id: 'potencia',
      titulo: B('Uma potência gigante em poucos passos', 'A giant power in a few steps'),
      gerar: r => ({ m: r.um([11, 13, 17, 19, 23, 29, 31]), a: r.int(2, 9), e: r.int(33, 62) }),
      vale: p => { const b = p.e.toString(2).split('1').length - 1; return b >= 3 && potMod(p.a, p.e, p.m) > 1 && p.a % p.m !== 1 && new Set([1, 2, 4, 8].map(k => potMod(p.a, k, p.m))).size === 4; },
      pedido: p => B(`Calcule $${p.a}^${p.e}$ módulo ${p.m} elevando ao quadrado várias vezes. Primeiro os restos de $${p.a}^2$, $${p.a}^4$ e $${p.a}^8$; depois o resultado. Quantas multiplicações esse método faz ao todo, contando os quadrados até $${p.a}^32$ e as junções?`, `Compute $${p.a}^${p.e}$ modulo ${p.m} by repeated squaring. First the remainders of $${p.a}^2$, $${p.a}^4$ and $${p.a}^8$; then the result. How many multiplications does this method take in all, counting the squarings up to $${p.a}^32$ and the combinations?`),
      campos: p => [{ id: 'q', t: 'vet', n: 3, rot: B('Restos dos expoentes 2, 4 e 8', 'Remainders for exponents 2, 4 and 8') }, { id: 'f', t: 'num', mod: p.m, rot: B(`Resto de $${p.a}^${p.e}$`, `Remainder of $${p.a}^${p.e}$`) }, { id: 'n', t: 'num', rot: B('Multiplicações', 'Multiplications') }],
      certo: p => ({ q: [2, 4, 8].map(k => potMod(p.a, k, p.m)), f: potMod(p.a, p.e, p.m), n: 5 + p.e.toString(2).split('1').length - 2 }),
      erros: p => [
        { c: 'f', v: mod(p.a * p.e, p.m), fb: B('Isso é multiplicar pelo expoente. Aqui o expoente conta quantas vezes a base se multiplica.', 'That multiplies by the exponent. Here the exponent counts how many times the base multiplies itself.') },
        { c: 'f', v: potMod(p.a, p.e % p.m, p.m), fb: B(`O expoente não pode ser reduzido módulo ${p.m}. Só a base pode.`, `The exponent cannot be reduced modulo ${p.m}. Only the base can.`) },
        { c: 'n', v: p.e - 1, fb: B('Esse é o jeito ingênuo, multiplicando um a um. Conte os quadrados e as junções.', 'That is the naive way, multiplying one by one. Count the squarings and the combinations.') },
      ],
      dicas: p => { const b = p.e.toString(2), ex = [...b].reverse().map((x, i) => (x === '1' ? 2 ** i : 0)).filter(Boolean).reverse(); return [
        B('Escreva o expoente como soma de potências de 2.', 'Write the exponent as a sum of powers of 2.'),
        B(`$${p.e} = ${ex.join(' + ')}$. Eleve ao quadrado e reduza a cada passo.`, `$${p.e} = ${ex.join(' + ')}$. Square and reduce at each step.`),
        B(`Os restos dos expoentes 1, 2, 4, 8, 16 e 32 são ${[1, 2, 4, 8, 16, 32].map(k => potMod(p.a, k, p.m)).join(', ')}. Multiplique os que correspondem a ${ex.join(', ')}. São 5 quadrados e ${ex.length - 1} junções.`, `The remainders for exponents 1, 2, 4, 8, 16 and 32 are ${[1, 2, 4, 8, 16, 32].map(k => potMod(p.a, k, p.m)).join(', ')}. Multiply those for ${ex.join(', ')}. That is 5 squarings and ${ex.length - 1} combinations.`),
      ]; },
      concluir: p => B(`O número $${p.a}^${p.e}$ tem ${Math.floor(p.e * Math.log10(p.a)) + 1} algarismos, e você nunca escreveu mais que três. Com um expoente de 600 algarismos, como os da internet, são uns poucos milhares de multiplicações.`, `The number $${p.a}^${p.e}$ has ${Math.floor(p.e * Math.log10(p.a)) + 1} digits, and you never wrote more than three. With a 600-digit exponent, like those on the internet, it takes a few thousand multiplications.`),
    },
    {
      id: 'inverso',
      titulo: B('Dividir sem dividir', 'Dividing without dividing'),
      gerar: r => ({ m: r.um([26, 31, 35, 37, 41, 43, 47, 53]), a: r.int(5, 25), c: r.int(2, 20) }),
      vale: p => mdcN(p.a, p.m) === 1 && p.a < p.m && inversoMod(p.a, p.m) !== p.a && inversoMod(p.a, p.m) > 2 && p.m % p.a !== 1 && mod(p.c * inversoMod(p.a, p.m), p.m) !== p.c && p.c % p.a,
      pedido: p => B(`Ache inteiros $x$ e $y$ com $${p.a}x + ${p.m}y = 1$. Tire daí o inverso de ${p.a} módulo ${p.m}, entre 1 e ${p.m - 1}. Use-o para resolver $${p.a}z ≡ ${p.c}$ módulo ${p.m}.`, `Find integers $x$ and $y$ with $${p.a}x + ${p.m}y = 1$. From them get the inverse of ${p.a} modulo ${p.m}, between 1 and ${p.m - 1}. Use it to solve $${p.a}z ≡ ${p.c}$ modulo ${p.m}.`),
      campos: p => [{ id: 'b', t: 'vet', n: 2, rot: B('$(x, y)$', '$(x, y)$') }, { id: 'i', t: 'num', mod: p.m, rot: B('Inverso', 'Inverse') }, { id: 'z', t: 'num', mod: p.m, rot: B('$z$', '$z$') }],
      livres: ['b'],
      certo: p => { const i = inversoMod(p.a, p.m); return { b: [i, (1 - p.a * i) / p.m], i, z: mod(i * p.c, p.m) }; },
      falha: () => [{ b: [0, 0] }, { b: ['1/2', '0'] }],
      erros: p => [
        { c: 'i', v: `1/${p.a}`, fb: B(`Nos restos só há inteiros. O inverso é o inteiro que, multiplicado por ${p.a}, deixa resto 1.`, `Among remainders there are only integers. The inverse is the integer that, multiplied by ${p.a}, leaves remainder 1.`) },
        { c: 'i', v: p.m - inversoMod(p.a, p.m), fb: B(`Esse, vezes ${p.a}, deixa resto ${p.m - 1}, que é $-1$. Confira o sinal de $x$.`, `That one times ${p.a} leaves remainder ${p.m - 1}, which is $-1$. Check the sign of $x$.`) },
        { c: 'z', v: mod(p.a * p.c, p.m), fb: B(`Você multiplicou por ${p.a} de novo. Para desfazer, multiplique ${p.c} pelo inverso.`, `You multiplied by ${p.a} again. To undo it, multiply ${p.c} by the inverse.`) },
      ],
      conferir: (p, v) => {
        const [x, y] = v.b;
        if (!Number.isInteger(x) || !Number.isInteger(y)) return { c: 'b', fb: B('Os dois precisam ser inteiros. Um deles costuma sair negativo.', 'Both must be integers. One of them usually comes out negative.') };
        const s = p.a * x + p.m * y;
        return s === 1 ? null : { c: 'b', fb: s === -1 ? B('Deu $-1$: troque os dois sinais.', 'It gives $-1$: flip both signs.') : p.a * y + p.m * x === 1 ? B(`Os números estão trocados: o primeiro multiplica ${p.a}.`, `The numbers are swapped: the first multiplies ${p.a}.`) : B(`Isso dá ${s}. Refaça a volta do algoritmo, trocando um resto por vez.`, `That gives ${s}. Redo the way back of the algorithm, replacing one remainder at a time.`) };
      },
      dicas: p => { const L = []; let a = p.m, b = p.a; while (b) { L.push(`$${a} = ${Math.floor(a / b)}*${b} + ${a % b}$`); [a, b] = [b, a % b]; } const i = inversoMod(p.a, p.m); return [
        B(`Comece dividindo ${p.m} por ${p.a} e siga com os restos, até sobrar 1.`, `Start by dividing ${p.m} by ${p.a} and continue with the remainders until 1 is left.`),
        B(`${L.slice(0, -1).join(', ')}. Agora volte da última para a primeira.`, `${L.slice(0, -1).join(', ')}. Now go back from the last to the first.`),
        B(`$${p.a}*${i} = ${p.a * i} = ${(p.a * i - 1) / p.m}*${p.m} + 1$. Isso dá $x$, $y$ e o inverso. Depois, $z ≡ ${p.c}*${i}$.`, `$${p.a}*${i} = ${p.a * i} = ${(p.a * i - 1) / p.m}*${p.m} + 1$. That gives $x$, $y$ and the inverse. Then $z ≡ ${p.c}*${i}$.`),
      ]; },
      concluir: () => B('Euclides leva poucos passos mesmo com centenas de algarismos: a cada dois passos o resto cai pelo menos pela metade. Testar um por um levaria mais que a idade do universo.', 'Euclid takes few steps even with hundreds of digits: every two steps the remainder falls by at least half. Testing one by one would take longer than the age of the universe.'),
    },
    {
      id: 'quebrar',
      titulo: B('Quebrar a cifra', 'Breaking the cipher'),
      gerar: r => { const w = r.varios(PALAVRAS, 1)[0]; return { w, a: r.um([3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]), b: r.int(1, 25), l: r.varios([0, 1, 2, 3, 4, 6, 8, 11, 13, 17, 18, 19], 2) }; },
      vale: p => mdcN(Math.abs(p.l[0] - p.l[1]), 26) === 1,
      pedido: p => { const [x, y] = p.l, f = q => LETRAS[mod(p.a * q + p.b, 26)]; return B(`O inimigo numera as letras de a = 0 até z = 25 e troca cada $x$ por $a x + b$ módulo 26. Você descobriu que a letra **${LETRAS[x]}** (${x}) virou **${f(x)}** (${mod(p.a * x + p.b, 26)}) e a letra **${LETRAS[y]}** (${y}) virou **${f(y)}** (${mod(p.a * y + p.b, 26)}). Ache $a$ e $b$ e decifre a palavra **${cifra(p.w, p.a, p.b)}**.`, `The enemy numbers the letters from a = 0 to z = 25 and replaces each $x$ with $a x + b$ modulo 26. You found out that the letter **${LETRAS[x]}** (${x}) became **${f(x)}** (${mod(p.a * x + p.b, 26)}) and the letter **${LETRAS[y]}** (${y}) became **${f(y)}** (${mod(p.a * y + p.b, 26)}). Find $a$ and $b$ and decrypt the word **${cifra(p.w, p.a, p.b)}**.`); },
      campos: [{ id: 'a', t: 'num', mod: 26, rot: B('$a$', '$a$') }, { id: 'b', t: 'num', mod: 26, rot: B('$b$', '$b$') }, { id: 'w', t: 'txt', rot: B('Palavra decifrada', 'Decrypted word') }],
      certo: p => ({ a: p.a, b: p.b, w: p.w }),
      aceita: p => [{ w: p.w.toUpperCase() }],
      erros: p => [
        { c: 'a', v: mod(-p.a, 26), fb: B('O sinal trocou: subtraia as duas equações na mesma ordem dos dois lados.', 'The sign flipped: subtract the two equations in the same order on both sides.') },
        { c: 'w', v: cifra(cifra(p.w, p.a, p.b), p.a, p.b), fb: B('Você cifrou de novo. Para decifrar, tire $b$ e multiplique pelo **inverso** de $a$.', 'You encrypted it again. To decrypt, subtract $b$ and multiply by the **inverse** of $a$.') },
        { c: 'w', v: cifra(p.w, p.a, p.b), fb: B('Essa é a palavra cifrada.', 'That is the encrypted word.') },
      ],
      dicas: p => { const [x, y] = p.l, X = mod(p.a * x + p.b, 26), Y = mod(p.a * y + p.b, 26); return [
        B('Cada letra conhecida dá uma equação. Subtraia uma da outra e o $b$ some.', 'Each known letter gives an equation. Subtract one from the other and $b$ disappears.'),
        B(`$a*(${x} - ${y}) ≡ ${X} - ${Y}$ módulo 26, isto é, $${mod(x - y, 26)}a ≡ ${mod(X - Y, 26)}$. Multiplique pelo inverso de ${mod(x - y, 26)}.`, `$a*(${x} - ${y}) ≡ ${X} - ${Y}$ modulo 26, that is, $${mod(x - y, 26)}a ≡ ${mod(X - Y, 26)}$. Multiply by the inverse of ${mod(x - y, 26)}.`),
        B(`$a = ${p.a}$ e $b = ${p.b}$. O inverso de ${p.a} módulo 26 é ${inversoMod(p.a, 26)}: para cada letra $y$ da cifra, $x ≡ ${inversoMod(p.a, 26)}(y - ${p.b})$.`, `$a = ${p.a}$ and $b = ${p.b}$. The inverse of ${p.a} modulo 26 is ${inversoMod(p.a, 26)}: for each cipher letter $y$, $x ≡ ${inversoMod(p.a, 26)}(y - ${p.b})$.`),
      ]; },
      concluir: () => B('Bastaram duas letras. E quem tem a chave de cifrar calcula a de decifrar com Euclides: numa cifra assim, a chave precisa ser secreta. A próxima resolve isso.', 'Two letters were enough. And whoever has the encryption key can compute the decryption key with Euclid: in such a cipher, the key must be secret. The next one solves that.'),
    },
    {
      id: 'publica',
      titulo: B('A chave pintada no casco', 'The key painted on the hull'),
      gerar: r => { const [p, q] = r.varios([3, 5, 7, 11, 13, 17, 19], 2), f = (p - 1) * (q - 1); return { p, q, e: r.um([3, 5, 7, 11, 13, 17]), M: r.int(2, p * q - 2), f }; },
      vale: p => { const n = p.p * p.q; if (n < 50 || n > 260 || p.e >= p.f || mdcN(p.e, p.f) !== 1 || mdcN(p.M, n) !== 1) return false; const d = inversoMod(p.e, p.f), c = potMod(p.M, p.e, n); return d !== p.e && d > 2 && c !== p.M && primo(p.p); },
      pedido: p => { const n = p.p * p.q; return B(`Sem roteiro. No casco está pintado: $n = ${n}$, $e = ${p.e}$. Quem quer mandar um número $M$ manda $C ≡ M^${p.e}$ módulo ${n}. Você interceptou $C = ${potMod(p.M, p.e, n)}$. O número ${n} é pequeno o bastante para fatorar. Ache os dois primos, o expoente secreto $d$ com $e d ≡ 1$ módulo $(p - 1)(q - 1)$, e a mensagem $M ≡ C^d$.`, `No script. Painted on the hull: $n = ${n}$, $e = ${p.e}$. Anyone who wants to send a number $M$ sends $C ≡ M^${p.e}$ modulo ${n}. You intercepted $C = ${potMod(p.M, p.e, n)}$. The number ${n} is small enough to factor. Find the two primes, the secret exponent $d$ with $e d ≡ 1$ modulo $(p - 1)(q - 1)$, and the message $M ≡ C^d$.`); },
      campos: p => [{ id: 'f', t: 'conj', rot: B('Os dois primos (separe com ;)', 'The two primes (separate with ;)') }, { id: 'd', t: 'num', mod: p.f, rot: B('Expoente secreto $d$', 'Secret exponent $d$') }, { id: 'M', t: 'num', mod: p.p * p.q, rot: B('Mensagem $M$', 'Message $M$') }],
      certo: p => ({ f: [p.p, p.q], d: inversoMod(p.e, p.f), M: p.M }),
      erros: p => { const n = p.p * p.q, dn = inversoMod(p.e, n); return [
        { c: 'f', v: [1, n], fb: B('Um não é primo. Teste a divisão por 3, 5, 7, 11, 13.', 'One is not prime. Try dividing by 3, 5, 7, 11, 13.') },
        ...(dn && dn !== inversoMod(p.e, p.f) ? [{ c: 'd', v: dn, fb: B(`Esse é o inverso módulo ${n}. Os expoentes giram num círculo de tamanho $(p - 1)(q - 1) = ${p.f}$: é nele que se inverte.`, `That is the inverse modulo ${n}. Exponents go round a circle of size $(p - 1)(q - 1) = ${p.f}$: that is where you invert.`) }] : []),
        { c: 'M', v: potMod(potMod(p.M, p.e, n), p.e, n), fb: B('Você elevou à chave pública outra vez, e isso cifra de novo. Use o $d$.', 'You raised it to the public key again, and that encrypts once more. Use $d$.') },
      ]; },
      dicas: p => { const n = p.p * p.q, d = inversoMod(p.e, p.f); return [
        B('Fatorar é o passo que o inimigo não consegue dar com números de 600 algarismos. Com este, basta testar primos até a raiz.', 'Factoring is the step an enemy cannot take with 600-digit numbers. With this one, just test primes up to the square root.'),
        B(`$${n} = ${p.p}*${p.q}$ e $(p - 1)(q - 1) = ${p.f}$. Agora ache o inverso de ${p.e} módulo ${p.f} com Euclides.`, `$${n} = ${p.p}*${p.q}$ and $(p - 1)(q - 1) = ${p.f}$. Now find the inverse of ${p.e} modulo ${p.f} with Euclid.`),
        B(`$d = ${d}$, porque $${p.e}*${d} = ${p.e * d} ≡ 1$ módulo ${p.f}. Calcule $${potMod(p.M, p.e, n)}^${d}$ módulo ${n} por quadrados sucessivos.`, `$d = ${d}$, because $${p.e}*${d} = ${p.e * d} ≡ 1$ modulo ${p.f}. Compute $${potMod(p.M, p.e, n)}^${d}$ modulo ${n} by repeated squaring.`),
      ]; },
      concluir: () => B('Funciona porque $C^d = M^(e d)$ e $e d$ deu uma volta completa mais um: $M^(1 + k(p - 1)(q - 1)) ≡ M$. Isso é o **RSA**. Quem fatora $n$ abre tudo, e até hoje ninguém conhece um jeito rápido de fatorar números enormes num computador comum.', 'It works because $C^d = M^(e d)$ and $e d$ went full circle plus one: $M^(1 + k(p - 1)(q - 1)) ≡ M$. This is **RSA**. Whoever factors $n$ opens everything, and to this day nobody knows a fast way to factor huge numbers on an ordinary computer.'),
    },
  ],
  fecho: {
    limites: B('Este RSA é o esqueleto, e sozinho é frágil: a mesma mensagem dá sempre a mesma cifra. Na prática usa-se um enchimento aleatório e uma biblioteca auditada. Nunca escreva a própria criptografia para produção.', 'This RSA is the skeleton, and on its own it is fragile: the same message always gives the same cipher. In practice you use random padding and an audited library. Never write your own cryptography for production.'),
    trabalho: B('Dígito verificador de documentos e boletos, tabelas de espalhamento, geradores de números aleatórios, assinaturas digitais, listas circulares.', 'Check digits on documents and bills, hash tables, random number generators, digital signatures, circular lists.'),
    ponte: B('Para usar cifras e assinaturas com segurança, siga para o Mantis.sec.', 'To use ciphers and signatures safely, head to Mantis.sec.'),
  },
};
