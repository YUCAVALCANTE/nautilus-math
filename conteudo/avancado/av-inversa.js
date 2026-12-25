import { B, mat, col, par, det2, aplica, vezes, r as red } from './_base.js';

const inv2 = M => { const d = det2(M), [[a, b], [c, e]] = M; return [[`${e}/${d}`, `${-b}/${d}`], [`${-c}/${d}`, `${a}/${d}`]]; };
// a silhueta de uma concha em caixa: assimétrica, para se notar espelho e giro
const CONCHA = [[0, 0], [2, 0], [2.6, .7], [2.6, 1.6], [2, 2.2], [1.1, 2.2], [.5, 1.7], [.5, 1.1], [1, .8], [1.6, 1], [1.6, 1.4]];
const leva = (M, pts) => pts.map(q => aplica(M, q));

export default {
  id: 'av-inversa', estrato: 'sistemas', mundo: 4, quem: 'nautilus', minutos: 45,
  titulo: B('A matriz que desfaz', 'The matrix that undoes'),
  resumo: B('Determinante, inversa, o que nunca se desfaz e o que se desfaz mal.', 'Determinant, inverse, what can never be undone and what is undone badly.'),
  caso: [
    B('A câmera do submarino está torta: toda foto sai girada e esticada. A peça só chega no mês que vem. Se a distorção é uma matriz, talvez outra matriz devolva cada ponto ao lugar.', 'The submarine camera is bent: every photo comes out rotated and stretched. The spare part arrives next month. If the distortion is a matrix, maybe another matrix can put every point back.'),
    B('Você vai construir essa matriz, descobrir que distorções apagam informação para sempre, e ver um caso traiçoeiro: a que se desfaz no papel, mas amplia dezenas de vezes qualquer erro de medida.', 'You will build that matrix, find out which distortions erase information for good, and meet a treacherous case: one that can be undone on paper but magnifies any measurement error dozens of times.'),
  ],
  ideia: [
    B('A **inversa** de $A$ é a matriz $A^-1$ que desfaz o que $A$ fez: $A^-1 A = I$, e $I = [1, 0; 0, 1]$ deixa tudo como está. Achar a inversa é resolver um sistema para cada coluna de $I$.', 'The **inverse** of $A$ is the matrix $A^-1$ that undoes what $A$ did: $A^-1 A = I$, and $I = [1, 0; 0, 1]$ leaves everything as it is. Finding the inverse means solving one system for each column of $I$.'),
    B('Para $A = [a, b; c, d]$, resolver esses sistemas dá uma regra curta: $$A^-1 = 1/(a d - b c) [d, -b; -c, a]$$ Troque a diagonal, mude o sinal dos outros dois e divida tudo por $a d - b c$.', 'For $A = [a, b; c, d]$, solving those systems gives a short rule: $$A^-1 = 1/(a d - b c) [d, -b; -c, a]$$ Swap the diagonal, flip the sign of the other two and divide everything by $a d - b c$.'),
    B('**De onde vem a divisão?** O número $a d - b c$ é o **determinante**: o módulo dele diz por quanto $A$ multiplica as áreas, e o sinal negativo avisa que a figura saiu espelhada. Se ela dobra as áreas, quem desfaz precisa cortá-las pela metade. Se o determinante é zero, a figura virou um risco ou um ponto: a área sumiu e nenhuma matriz a traz de volta.', '**Where does the division come from?** The number $a d - b c$ is the **determinant**: its absolute value is the factor by which $A$ scales areas, and a negative sign means the shape came out mirrored. If it doubles areas, whatever undoes it must halve them. If the determinant is zero, the shape has collapsed onto a line or a point: the area is gone and no matrix brings it back.'),
    B('Para desfazer duas transformações que têm inversa, desfaça primeiro a última: $(A B)^-1 = B^-1 A^-1$. Em $A B$ quem age primeiro no ponto é $B$, a da direita. É como tirar a bota antes da meia.', 'To undo two transformations that have inverses, undo the last one first: $(A B)^-1 = B^-1 A^-1$. In $A B$, the one that acts first on the point is $B$, on the right. It is like taking off the boot before the sock.'),
  ],
  exemplo: {
    titulo: B('A inversa de $[2, 1; 5, 3]$', 'The inverse of $[2, 1; 5, 3]$'),
    passos: [
      B('Determinante: $2*3 - 1*5 = 1$. É diferente de zero, então a inversa existe.', 'Determinant: $2*3 - 1*5 = 1$. It is nonzero, so the inverse exists.'),
      B('Troco a diagonal: 3 e 2 mudam de lugar. O 1 e o 5 ganham sinal de menos: $[3, -1; -5, 2]$.', 'I swap the diagonal: 3 and 2 trade places. The 1 and the 5 get a minus sign: $[3, -1; -5, 2]$.'),
      B('Divido tudo pelo determinante, que aqui é 1. A inversa é $[3, -1; -5, 2]$.', 'I divide everything by the determinant, which here is 1. The inverse is $[3, -1; -5, 2]$.'),
      B('Confiro multiplicando: $[3, -1; -5, 2] [2, 1; 5, 3] = [6 - 5, 3 - 3; -10 + 10, -5 + 6] = [1, 0; 0, 1]$.', 'I check by multiplying: $[3, -1; -5, 2] [2, 1; 5, 3] = [6 - 5, 3 - 3; -10 + 10, -5 + 6] = [1, 0; 0, 1]$.'),
    ],
  },
  exercicios: [
    {
      id: 'dois-por-dois',
      titulo: B('Desfazer uma distorção', 'Undoing a distortion'),
      gerar: r => ({ A: [[r.naoZero(-4, 5), r.naoZero(-4, 5)], [r.naoZero(-4, 5), r.naoZero(-4, 5)]] }),
      vale: p => { const d = Math.abs(det2(p.A)); return d >= 2 && d <= 10 && p.A[0][0] !== p.A[1][1] && Math.abs(p.A[0][1]) !== Math.abs(p.A[1][0]); },
      pedido: p => B(`A câmera aplica $A = ${mat(p.A)}$ em cada ponto. Calcule o determinante e a inversa. Pode responder em frações.`, `The camera applies $A = ${mat(p.A)}$ to every point. Find the determinant and the inverse. Fractions are fine.`),
      campos: [{ id: 'd', t: 'num', rot: B('Determinante', 'Determinant') }, { id: 'I', t: 'mat', l: 2, k: 2, rot: B('$A^-1$', '$A^-1$') }],
      certo: p => ({ d: det2(p.A), I: inv2(p.A) }),
      erros: p => { const d = det2(p.A), [[a, b], [c, e]] = p.A; return [
        { c: 'd', v: a * e + b * c, fb: B('Os dois produtos estão certos. Falta subtrair o segundo em vez de somar.', 'Both products are right. The second one must be subtracted, not added.') },
        { c: 'I', v: [e, -b, -c, a], fb: B(`Troca e sinais certos. Falta dividir as quatro entradas pelo determinante, ${d}: a matriz A multiplica áreas por esse fator, e quem desfaz precisa devolver o tamanho.`, `The swap and the signs are right. You still have to divide all four entries by the determinant, ${d}: A scales areas by that factor, and undoing it must restore the size.`) },
        { c: 'I', v: [`${a}/${d}`, `${-b}/${d}`, `${-c}/${d}`, `${e}/${d}`], fb: B('Falta trocar de lugar os dois números da diagonal principal.', 'The two numbers on the main diagonal still have to trade places.') },
        { c: 'I', v: [`${e}/${d}`, `${b}/${d}`, `${c}/${d}`, `${a}/${d}`], fb: B('Faltam os sinais de menos fora da diagonal. Multiplique sua matriz por A: os cantos precisam dar zero.', 'The minus signs off the diagonal are missing. Multiply your matrix by A: the corners must come out zero.') },
      ]; },
      dicas: p => { const [[a, b], [c, e]] = p.A; return [
        B('Comece pelo determinante: produto da diagonal principal menos o produto da outra.', 'Start with the determinant: product of the main diagonal minus the product of the other one.'),
        B(`$${a}*(${e}) - (${b})*(${c})$. Depois troque ${a} com ${e} e mude o sinal de ${b} e ${c}.`, `$${a}*(${e}) - (${b})*(${c})$. Then swap ${a} with ${e} and flip the signs of ${b} and ${c}.`),
        B(`A matriz antes de dividir é $${mat([[e, -b], [-c, a]])}$. Divida cada entrada por $${det2(p.A)}$.`, `Before dividing, the matrix is $${mat([[e, -b], [-c, a]])}$. Divide every entry by $${det2(p.A)}$.`),
      ]; },
      concluir: p => B(`O determinante ${det2(p.A)} diz que a câmera multiplica áreas por ${Math.abs(det2(p.A))}${det2(p.A) < 0 ? ' e ainda espelha a imagem, por causa do sinal negativo' : ''}. A inversa tem determinante $1/(${det2(p.A)})$.`, `The determinant ${det2(p.A)} says the camera scales areas by ${Math.abs(det2(p.A))}${det2(p.A) < 0 ? ' and also mirrors the image, because of the negative sign' : ''}. The inverse has determinant $1/(${det2(p.A)})$.`),
    },
    {
      id: 'giro-e-escala',
      titulo: B('Primeiro a bota, depois a meia', 'Boot first, then the sock'),
      gerar: r => { const g = r.um([[[0, -1], [1, 0]], [[0, 1], [-1, 0]]]), k = r.um([2, 3]), h = r.um([-1, 1, 2]); const E = [[k, 0], [0, h]]; return { G: g, E, k, h, M: vezes(E, g), anti: g[1][0] === 1 }; },
      vale: p => p.k !== p.h,
      pedido: p => B(`A foto foi girada 90° no sentido ${p.anti ? 'anti-horário' : 'horário'} e **depois** esticada: o eixo $x$ por ${p.k} e o eixo $y$ por ${p.h}. Escreva a matriz que devolve a concha ao contorno tracejado.`, `The photo was rotated 90° ${p.anti ? 'counterclockwise' : 'clockwise'} and **then** stretched: the $x$ axis by ${p.k} and the $y$ axis by ${p.h}. Write the matrix that puts the shell back on the dashed outline.`),
      figura: (p, v) => {
        const M = v.R?.every(Number.isFinite) ? [[v.R[0], v.R[1]], [v.R[2], v.R[3]]] : null, D = leva(p.M, CONCHA);
        return { x: [-8, 8], y: [-6, 6], iguais: true, desc: B('O contorno original da concha, a concha distorcida e a concha depois da sua matriz.', 'The original outline of the shell, the distorted shell and the shell after your matrix.'), itens: [
          { k: 'poli', pts: CONCHA, trac: true, cor: 'marfim' }, { k: 'poli', pts: D, cor: 'bruma', cheio: true }, ...(M ? [{ k: 'poli', pts: leva(M, D), cor: 'ouro', cheio: true }] : [])] };
      },
      campos: [{ id: 'R', t: 'mat', l: 2, k: 2, rot: B('Matriz que desfaz', 'Matrix that undoes') }],
      certo: p => ({ R: inv2(p.M) }),
      erros: p => { const Gi = [[p.G[0][0], p.G[1][0]], [p.G[0][1], p.G[1][1]]], Ei = [[`1/${p.k}`, 0], [0, `1/${p.h}`]]; const X = vezes([[1 / p.k, 0], [0, 1 / p.h]], Gi).map(l => l.map(v => red(v, 12)));
        return [
          { c: 'R', v: p.M, fb: B('Essa é a matriz que entortou a foto. A pedida faz o caminho de volta.', 'That is the matrix that bent the photo. The one you need goes the other way.') },
          { c: 'R', v: Gi, fb: B('O giro está desfeito, mas a esticada continua lá. Olhe o tamanho da concha dourada.', 'The rotation is undone, but the stretch is still there. Look at the size of the golden shell.') },
          { c: 'R', v: Ei, fb: B('A esticada saiu, mas a concha continua girada.', 'The stretch is gone, but the shell is still rotated.') },
          { c: 'R', v: X, fb: B('Você desfez as duas, mas na ordem errada: a esticada foi a última a entrar e precisa ser a primeira a sair. A matriz que age primeiro fica à direita.', 'You undid both, but in the wrong order: the stretch went in last and must come out first. The matrix that acts first sits on the right.') },
        ]; },
      dicas: p => [
        B('O que foi feito por último? Desfaça isso primeiro.', 'What was done last? Undo that first.'),
        B(`Para desfazer a esticada, use $[1/${p.k}, 0; 0, 1/(${p.h})]$. Para desfazer o giro, gire 90° para o outro lado: $${mat([[p.G[0][0], p.G[1][0]], [p.G[0][1], p.G[1][1]]])}$.`, `To undo the stretch, use $[1/${p.k}, 0; 0, 1/(${p.h})]$. To undo the rotation, rotate 90° the other way: $${mat([[p.G[0][0], p.G[1][0]], [p.G[0][1], p.G[1][1]]])}$.`),
        B('Multiplique nesta ordem: (desfaz giro) vezes (desfaz esticada). A da direita age primeiro sobre o ponto.', 'Multiply in this order: (undo rotation) times (undo stretch). The one on the right acts on the point first.'),
      ],
      concluir: () => B('A regra $(E G)^-1 = G^-1 E^-1$ vale para qualquer sequência de matrizes com inversa. É assim que um programa de modelagem 3D volta do mundo para o sistema de cada peça.', 'The rule $(E G)^-1 = G^-1 E^-1$ holds for any sequence of invertible matrices. That is how 3D software goes from world coordinates back to each part’s own frame.'),
    },
    {
      id: 'sem-volta',
      titulo: B('O que se perde para sempre', 'What is lost for good'),
      gerar: r => { const a = r.naoZero(-4, 4), m = r.um([2, 3, -2, -3]), b = r.naoZero(-4, 4); return { a, b, c: a * m, k: b * m }; },
      vale: p => p.b !== p.c && p.a !== p.b,
      pedido: p => B(`Em $A = [${p.a}, ${p.b}; ${p.c}, k]$, ache o $k$ que torna a volta impossível. Depois ache um vetor **não nulo** que essa matriz esmaga em $(0, 0)$.`, `In $A = [${p.a}, ${p.b}; ${p.c}, k]$, find the $k$ that makes the way back impossible. Then find a **nonzero** vector that this matrix crushes to $(0, 0)$.`),
      figura: (p, v) => { const k = Number.isFinite(v.k) ? v.k : 0, M = [[p.a, p.b], [p.c, k]], q = leva(M, [[0, 0], [1, 0], [1, 1], [0, 1]]), n = v.n?.every(Number.isFinite) ? v.n : null;
        return { x: [-14, 14], y: [-14, 14], iguais: true, desc: B('O quadrado unitário depois da matriz e o seu vetor, com a imagem dele.', 'The unit square after the matrix, and your vector with its image.'), itens: [{ k: 'poli', pts: q, cor: 'ouro', cheio: true }, ...(n ? [{ k: 'vetor', v: n, cor: 'mar', rot: 'n' }, { k: 'vetor', v: aplica(M, n), cor: 'coral', rot: 'A n' }] : [])] }; },
      campos: [{ id: 'k', t: 'num', rot: B('$k$', '$k$') }, { id: 'n', t: 'vet', n: 2, rot: B('Vetor esmagado', 'Crushed vector') }],
      livres: ['n'],
      certo: p => ({ k: p.k, n: [p.b, -p.a] }),
      erros: p => [{ c: 'k', v: `${p.a * p.c}/${p.b}`, fb: B('O determinante é $a d - b c$. Você igualou o produto errado: a diagonal principal é a de $k$.', 'The determinant is $a d - b c$. You matched the wrong product: the main diagonal is the one with $k$.') }],
      conferir: (p, v, U) => {
        if (v.n.every(x => x === 0)) return { c: 'n', fb: B('O vetor nulo vai para zero em qualquer matriz. O pedido é um que não seja nulo.', 'The zero vector goes to zero under every matrix. The request is for one that is not zero.') };
        const w = aplica([[p.a, p.b], [p.c, p.k]], v.n);
        return w.every(x => U.pertoDe(x, 0)) ? null : { c: 'n', fb: U.pertoDe(w[0], 0) || U.pertoDe(w[1], 0) ? B(`Uma coordenada zerou e a outra não: o resultado é (${red(w[0], 3)}, ${red(w[1], 3)}).`, `One coordinate became zero and the other did not: the result is (${red(w[0], 3)}, ${red(w[1], 3)}).`) : B(`Esse vetor vai para (${red(w[0], 3)}, ${red(w[1], 3)}). Resolva a primeira linha igual a zero.`, `That vector goes to (${red(w[0], 3)}, ${red(w[1], 3)}). Solve the first row equal to zero.`) };
      },
      dicas: p => [
        B('A volta é impossível quando a área some. Que número mede isso?', 'There is no way back when the area vanishes. Which number measures that?'),
        B(`Resolva $${p.a}k - (${p.b})*(${p.c}) = 0$. Depois procure $(x, y)$ com $${p.a}x + (${p.b})y = 0$.`, `Solve $${p.a}k - (${p.b})*(${p.c}) = 0$. Then look for $(x, y)$ with $${p.a}x + (${p.b})y = 0$.`),
        B(`$k = ${p.k}$. Para zerar $${p.a}x + (${p.b})y$, um truque: $x = ${p.b}$ e $y = ${-p.a}$. Qualquer múltiplo também serve.`, `$k = ${p.k}$. To cancel $${p.a}x + (${p.b})y$, a trick: $x = ${p.b}$ and $y = ${-p.a}$. Any multiple works too.`),
      ],
      concluir: () => B('Se um vetor não nulo vira zero, dois pontos diferentes caem no mesmo lugar, e nenhuma conta diz de qual deles a imagem veio. É por isso que a inversa não existe.', 'If a nonzero vector becomes zero, two different points land in the same place, and no calculation can tell which one the image came from. That is why there is no inverse.'),
    },
    {
      id: 'quase-singular',
      titulo: B('Existe, mas não confie', 'It exists, but do not trust it'),
      gerar: r => { const q = r.um([20, 25, 50, 100, 200]), x = r.naoZero(-4, 5), y = r.naoZero(-4, 5), j = r.um([1, 2, 3]); return { q, e: 1 / q, x, y, j, s: x + y, t: red(x + y + y / q), t2: red(x + y + (y + j) / q) }; },
      vale: p => p.x !== p.y && p.x - p.j !== p.y + p.j && p.s !== 0,
      pedido: p => B(`Dois sensores quase iguais medem $x + y = ${p.s}$ e $x + ${1 + p.e}y = ${p.t}$. Resolva. No dia seguinte só a segunda leitura muda, para $${p.t2}$. Resolva de novo e diga por quanto o erro foi multiplicado: variação de $y$ dividida pela variação da leitura.`, `Two nearly identical sensors read $x + y = ${p.s}$ and $x + ${1 + p.e}y = ${p.t}$. Solve it. The next day only the second reading changes, to $${p.t2}$. Solve again and say by how much the error was multiplied: the change in $y$ divided by the change in the reading.`),
      campos: [
        { id: 'a', t: 'vet', n: 2, rot: B('$(x, y)$ no primeiro dia', '$(x, y)$ on day one') },
        { id: 'b', t: 'vet', n: 2, rot: B('$(x, y)$ no segundo dia', '$(x, y)$ on day two') },
        { id: 'f', t: 'num', rot: B('Fator de ampliação', 'Magnification factor') },
      ],
      certo: p => ({ a: [p.x, p.y], b: [p.x - p.j, p.y + p.j], f: p.q }),
      erros: p => [
        { c: 'b', v: [p.x, p.y + p.j], fb: B('O $y$ está certo. O $x$ também muda, porque a primeira equação continua exigindo a mesma soma.', 'Your $y$ is right. The $x$ changes too, because the first equation still demands the same sum.') },
        ...(p.j > 1 ? [{ c: 'f', v: p.j, fb: B('Isso é quanto $y$ mudou. Falta dividir pela mudança na leitura, que foi bem pequena.', 'That is how much $y$ changed. Divide by the change in the reading, which was tiny.') }] : [])],
      dicas: p => [
        B('Subtraia a primeira equação da segunda: o $x$ some.', 'Subtract the first equation from the second: $x$ disappears.'),
        B(`Sobra $${p.e}y = ${red(p.t - p.s)}$ no primeiro dia e $${p.e}y = ${red(p.t2 - p.s)}$ no segundo.`, `You get $${p.e}y = ${red(p.t - p.s)}$ on day one and $${p.e}y = ${red(p.t2 - p.s)}$ on day two.`),
        B(`A leitura mudou $${red(p.t2 - p.t)}$ e o $y$ mudou $${p.j}$. O fator é $${p.j}/${red(p.t2 - p.t)}$.`, `The reading changed by $${red(p.t2 - p.t)}$ and $y$ changed by $${p.j}$. The factor is $${p.j}/${red(p.t2 - p.t)}$.`),
      ],
      concluir: p => B(`O determinante é ${p.e}: diferente de zero, então a inversa existe. Mesmo assim, um tremor na leitura cresce ${p.q} vezes. Um sistema assim se chama **mal condicionado**, e o remédio é medir algo diferente, não calcular com mais casas.`, `The determinant is ${p.e}: nonzero, so the inverse exists. Even so, a tremor in the reading grows ${p.q} times. Such a system is called **ill-conditioned**, and the cure is to measure something different, not to compute with more digits.`),
    },
    {
      id: 'tres-canais',
      titulo: B('Devolver as cores', 'Bringing the colours back'),
      gerar: r => {
        const L = [[1, 0, 0], [r.int(-2, 2), 1, 0], [r.int(-2, 2), r.naoZero(-2, 2), 1]], U = [[1, r.naoZero(-2, 2), r.int(-2, 2)], [0, 1, r.int(-2, 2)], [0, 0, 1]];
        const A = vezes(L, U), Ui = [[1, -U[0][1], U[0][1] * U[1][2] - U[0][2]], [0, 1, -U[1][2]], [0, 0, 1]], Li = [[1, 0, 0], [-L[1][0], 1, 0], [L[1][0] * L[2][1] - L[2][0], -L[2][1], 1]];
        const px = [r.int(1, 9), r.int(1, 9), r.int(1, 9)];
        return { A, I: vezes(Ui, Li), px, m: aplica(A, px) };
      },
      vale: p => p.A.every(l => l.filter(x => x).length >= 2) && [0, 1, 2].every(j => p.A.filter(l => l[j]).length >= 2) && p.I.flat().every(x => Math.abs(x) < 12) && p.A.flat().some((x, i) => x !== p.A[i % 3][Math.floor(i / 3)]),
      pedido: p => B(`O sensor de cor mistura os três canais pela matriz $A = ${mat(p.A)}$. Ache $A^-1$. Um ponto da foto foi lido como $${col(p.m)}$: que cor $(R, G, B)$ ele tinha?`, `The colour sensor mixes the three channels through the matrix $A = ${mat(p.A)}$. Find $A^-1$. One point of the photo was read as $${col(p.m)}$: what colour $(R, G, B)$ was it?`),
      campos: [{ id: 'I', t: 'mat', l: 3, k: 3, rot: B('$A^-1$', '$A^-1$') }, { id: 'c', t: 'vet', n: 3, rot: B('Cor original', 'Original colour') }],
      certo: p => ({ I: p.I, c: p.px }),
      erros: p => [{ c: 'c', v: aplica(p.A, p.m), fb: B('Você aplicou $A$ mais uma vez, e misturou as cores de novo. Use a inversa.', 'You applied $A$ once more and mixed the colours again. Use the inverse.') }],
      dicas: () => [
        B('Escreva $A$ ao lado da identidade e escalone as duas juntas até a esquerda virar a identidade.', 'Write $A$ next to the identity and reduce both together until the left side becomes the identity.'),
        B('Primeiro zere abaixo da diagonal, coluna por coluna. Depois zere acima, de baixo para cima.', 'First clear below the diagonal, column by column. Then clear above it, from the bottom up.'),
        B('Cada coluna da inversa é a solução de $A x = $ uma coluna da identidade. Confira multiplicando $A^-1 A$ antes de usar a cor lida.', 'Each column of the inverse solves $A x = $ one column of the identity. Check by multiplying $A^-1 A$ before using the reading.'),
      ],
      concluir: () => B('Fotógrafos chamam isso de matriz de correção de cor. Para um ponto só, resolver o sistema é mais barato que inverter. A inversa compensa aqui porque a mesma matriz serve para milhões de pontos.', 'Photographers call this a colour correction matrix. For a single point, solving the system is cheaper than inverting. The inverse pays off here because the same matrix serves millions of points.'),
    },
  ],
  fecho: {
    limites: B('Só matriz quadrada com determinante diferente de zero tem inversa. E determinante pequeno não mede perigo sozinho: o que conta é quanto o erro cresce, o **número de condição**.', 'Only a square matrix with a nonzero determinant has an inverse. And a small determinant does not measure danger by itself: what matters is how much errors grow, the **condition number**.'),
    trabalho: B('Computação gráfica, calibração de câmeras e sensores, robótica. Em código, prefira `solve(A, b)` a `inv(A) @ b`: é mais rápido e perde menos precisão.', 'Computer graphics, camera and sensor calibration, robotics. In code, prefer `solve(A, b)` to `inv(A) @ b`: it is faster and loses less precision.'),
  },
};
