import { B, pol, r as red, par } from './_base.js';

const quad = p => pol([[p.a, 'x^2'], [p.b, 'x y'], [p.c, 'y^2'], [p.d, 'x'], [p.e, 'y']]);
const elipse = (a, b, f) => ({ k: 'param', f: t => [Math.sqrt(f / a) * Math.cos(t), Math.sqrt(f / b) * Math.sin(t)], de: 0, ate: 2 * Math.PI, cor: 'bruma' });
const desce = (p, n, k = 1e9) => { let x = p.x, y = p.y, i = 0; const pts = [[x, y]]; while (i < k && i < 400) { x -= n * p.a * x; y -= n * p.b * y; pts.push([x, y]); i++; if (!(Math.abs(x) + Math.abs(y) < 1e9)) break; } return pts; };
const val = (p, q) => (p.a * q[0] ** 2 + p.b * q[1] ** 2) / 2;

export default {
  id: 'av-gradiente', estrato: 'mudanca', mundo: 8, quem: 'nautilus', minutos: 50,
  titulo: B('Descer em duas direções', 'Descending in two directions'),
  resumo: B('Derivadas parciais, o vetor gradiente, passos à mão, o passo que diverge e o vale errado.', 'Partial derivatives, the gradient vector, steps by hand, the step that diverges and the wrong valley.'),
  caso: [
    B('Um robô de sonda perdeu a câmera e precisa achar o ponto mais fundo de um cânion. Ele sente só a inclinação do chão onde está. Com passos curtos, a bateria acaba no caminho. Com passos longos, ele salta de uma parede à outra e sobe.', 'A probe robot lost its camera and must find the deepest point of a canyon. It feels only the slope of the ground where it stands. With short steps, the battery dies on the way. With long steps, it leaps from wall to wall and climbs.'),
    B('É o mesmo problema de ajustar um modelo com milhões de parâmetros. Aqui, com dois, dá para fazer cada conta e ver por que um passo funciona e outro explode.', 'It is the same problem as fitting a model with millions of parameters. Here, with two, you can do every calculation and see why one step works and another blows up.'),
  ],
  ideia: [
    B('Com duas variáveis, há uma inclinação para cada direção. A **derivada parcial** em $x$ congela o $y$, como se fosse um número, e deriva o resto. Escrevemos $f_x$ e $f_y$.', 'With two variables, there is a slope for each direction. The **partial derivative** in $x$ freezes $y$, as if it were a number, and differentiates the rest. We write $f_x$ and $f_y$.'),
    B('**Por que o gradiente aponta para a subida?** Andando um pouco, $(p, q)$, a altura muda perto de $f_x p + f_y q$. Isso é o produto escalar de $(f_x, f_y)$ com o passo. Entre passos do mesmo tamanho, o produto é maior quando os dois vetores têm a mesma direção. Para descer, vá ao contrário.', '**Why does the gradient point uphill?** Moving a little, $(p, q)$, the height changes by about $f_x p + f_y q$. That is the dot product of $(f_x, f_y)$ with the step. Among steps of the same length, the product is largest when both vectors share a direction. To descend, go the opposite way.'),
    B('O passo de descida é $$(x, y) - η (f_x, f_y)$$ e $η$ é o tamanho do passo. O gradiente é recalculado a cada parada, porque a inclinação muda.', 'The descent step is $$(x, y) - η (f_x, f_y)$$ and $η$ is the step size. The gradient is recomputed at every stop, because the slope changes.'),
    B('**Quando o passo explode.** Em $f = a x^2/2$, com $a > 0$, o passo leva $x$ a $x - η a x = (1 - η a) x$. Cada passo multiplica a distância por $1 - η a$. Se esse número passar de 1 em módulo, a distância cresce. Num vale estreito, a direção mais íngreme dita o limite e a mais plana sofre com a lentidão.', '**When the step blows up.** In $f = a x^2/2$, with $a > 0$, the step takes $x$ to $x - η a x = (1 - η a) x$. Each step multiplies the distance by $1 - η a$. If that number exceeds 1 in absolute value, the distance grows. In a narrow valley, the steepest direction sets the limit and the flattest one pays with slowness.'),
  ],
  exemplo: {
    titulo: B('Um passo em $f(x, y) = x^2 + x y + 2y^2$', 'One step on $f(x, y) = x^2 + x y + 2y^2$'),
    passos: [
      B('Congelo $y$: $f_x = 2x + y$. O termo $x y$ vira $y$, e $2y^2$ some por ser constante.', 'I freeze $y$: $f_x = 2x + y$. The term $x y$ becomes $y$, and $2y^2$ vanishes as a constant.'),
      B('Congelo $x$: $f_y = x + 4y$.', 'I freeze $x$: $f_y = x + 4y$.'),
      B('Em $(2, 1)$, o gradiente é $(5, 6)$. A descida mais forte é na direção $(-5, -6)$.', 'At $(2, 1)$, the gradient is $(5, 6)$. The steepest descent is in the direction $(-5, -6)$.'),
      B('Com $η = 0.1$: $(2, 1) - 0.1*(5, 6) = (1.5, 0.4)$.', 'With $η = 0.1$: $(2, 1) - 0.1*(5, 6) = (1.5, 0.4)$.'),
      B('Confiro que desceu: $f(2, 1) = 8$ e $f(1.5, 0.4) = 2.25 + 0.6 + 0.32 = 3.17$.', 'I check that it went down: $f(2, 1) = 8$ and $f(1.5, 0.4) = 2.25 + 0.6 + 0.32 = 3.17$.'),
    ],
  },
  exercicios: [
    {
      id: 'parciais',
      titulo: B('Congelar uma, derivar a outra', 'Freeze one, differentiate the other'),
      gerar: r => ({ a: r.naoZero(-5, 6), b: r.naoZero(-5, 6), c: r.naoZero(-5, 6), d: r.naoZero(-8, 8), e: r.naoZero(-8, 8), P: [r.int(-3, 3), r.int(-3, 3)] }),
      vale: p => { const g = [2 * p.a * p.P[0] + p.b * p.P[1] + p.d, p.b * p.P[0] + 2 * p.c * p.P[1] + p.e]; return g[0] !== g[1] && g[0] && g[1] && p.P[0] && p.P[1] && g[0] !== -g[1]; },
      pedido: p => B(`Para $f(x, y) = ${quad(p)}$, escreva as duas derivadas parciais e o gradiente no ponto $${par(p.P)}$.`, `For $f(x, y) = ${quad(p)}$, write both partial derivatives and the gradient at the point $${par(p.P)}$.`),
      campos: [{ id: 'fx', t: 'expr', vars: ['x', 'y'], rot: B('$f_x$', '$f_x$') }, { id: 'fy', t: 'expr', vars: ['x', 'y'], rot: B('$f_y$', '$f_y$') }, { id: 'g', t: 'vet', n: 2, rot: B('Gradiente no ponto', 'Gradient at the point') }],
      certo: p => ({ fx: `${2 * p.a}x+(${p.b})y+(${p.d})`, fy: `(${p.b})x+(${2 * p.c})y+(${p.e})`, g: [2 * p.a * p.P[0] + p.b * p.P[1] + p.d, p.b * p.P[0] + 2 * p.c * p.P[1] + p.e] }),
      erros: p => [
        { c: 'fx', v: `${2 * p.a}x+(${p.d})`, fb: B(`O termo $(${p.b})x y$ também depende de $x$. Com $y$ congelado, a derivada dele é $(${p.b})y$.`, `The term $(${p.b})x y$ also depends on $x$. With $y$ frozen, its derivative is $(${p.b})y$.`) },
        { c: 'fx', v: `${2 * p.a}x+(${p.b})+(${p.d})`, fb: B(`Ao derivar $(${p.b})x y$ em $x$, o $y$ fica: ele é um número congelado que multiplica.`, `When you differentiate $(${p.b})x y$ in $x$, the $y$ stays: it is a frozen number that multiplies.`) },
        { c: 'fx', v: `${2 * p.a}x+(${p.b})y+(${2 * p.c})y+(${p.d})+(${p.e})`, fb: B('Você somou a parte de $y$ junto. Com $y$ congelado, os termos só de $y$ são constantes e somem.', 'You included the $y$ part. With $y$ frozen, the terms with only $y$ are constants and vanish.') },
        { c: 'fy', v: `(${2 * p.c})y+(${p.e})`, fb: B(`Falta a contribuição de $(${p.b})x y$, agora com $x$ congelado.`, `The contribution of $(${p.b})x y$ is missing, now with $x$ frozen.`) },
      ],
      dicas: p => [
        B('Para $f_x$, cubra o $y$ com o dedo e finja que ele é um número, como 7.', 'For $f_x$, cover the $y$ with your finger and pretend it is a number, like 7.'),
        B(`$(${p.b})x y$ vira $(${p.b})y$ em $f_x$ e $(${p.b})x$ em $f_y$. Termos sem a letra da vez somem.`, `$(${p.b})x y$ becomes $(${p.b})y$ in $f_x$ and $(${p.b})x$ in $f_y$. Terms without the current letter vanish.`),
        B(`$f_x = ${pol([[2 * p.a, 'x'], [p.b, 'y'], [p.d, '']])}$. Ponha $x = ${p.P[0]}$ e $y = ${p.P[1]}$ nas duas para o gradiente.`, `$f_x = ${pol([[2 * p.a, 'x'], [p.b, 'y'], [p.d, '']])}$. Put $x = ${p.P[0]}$ and $y = ${p.P[1]}$ in both for the gradient.`),
      ],
      concluir: () => B('Para mil variáveis a receita não muda: mil parciais, uma de cada vez, com as outras congeladas.', 'For a thousand variables the recipe is the same: a thousand partials, one at a time, with the others frozen.'),
    },
    {
      id: 'direcao',
      titulo: B('Para onde é mais íngreme', 'Which way is steepest'),
      gerar: r => { const [m, n, h] = r.um([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [12, 5, 13], [8, 15, 17]]), s = [r.sinal(), r.sinal()], P = [r.naoZero(-3, 3), r.naoZero(-3, 3)]; return { g: [m * s[0], n * s[1]], h, P, u: r.um([[1, 0], [0, 1], [-1, 0], [0, -1]]) }; },
      pedido: p => B(`No ponto em que o robô está, o gradiente da altura do chão é $${par(p.g)}$ metros por metro. Dê uma direção em que ele desce o mais depressa possível e diga quanto a altura muda por metro nessa direção. Um cabo o obriga a sair na direção $${par(p.u)}$: quanto a altura muda por metro nesse caso?`, `Where the robot stands, the gradient of the ground height is $${par(p.g)}$ metres per metre. Give a direction in which it descends as fast as possible and say how much the height changes per metre that way. A cable forces it to leave in the direction $${par(p.u)}$: how much does the height change per metre then?`),
      figura: (p, v) => ({ x: [-p.h - 2, p.h + 2], y: [-p.h - 2, p.h + 2], iguais: true, desc: B('O gradiente no ponto e a direção que você escreveu.', 'The gradient at the point and the direction you wrote.'), itens: [{ k: 'vetor', v: p.g, cor: 'coral', rot: B('gradiente', 'gradient') }, ...(v.d ? [{ k: 'vetor', v: v.d, cor: 'mar', rot: B('sua direção', 'your direction') }] : [])] }),
      campos: [{ id: 'd', t: 'vet', n: 2, rot: B('Direção de descida', 'Descent direction') }, { id: 'm', t: 'num', rot: B('Mudança por metro nela', 'Change per metre that way') }, { id: 'c', t: 'num', rot: B('Mudança por metro no cabo', 'Change per metre along the cable') }],
      livres: ['d'],
      certo: p => ({ d: p.g.map(x => -x), m: -p.h, c: p.g[0] * p.u[0] + p.g[1] * p.u[1] }),
      erros: p => [
        { c: 'm', v: p.h, fb: B('Esse é o tamanho certo. Descendo, a altura diminui: a mudança é negativa.', 'The size is right. Going down, the height decreases: the change is negative.') },
        { c: 'm', v: -(p.h * p.h), fb: B('Você multiplicou o gradiente por ele mesmo sem reduzir o passo a um metro. Divida pelo comprimento.', 'You multiplied the gradient by itself without shrinking the step to one metre. Divide by its length.') },
        { c: 'm', v: -(Math.abs(p.g[0]) + Math.abs(p.g[1])), fb: B('O comprimento de um vetor não é a soma das coordenadas. Use a raiz da soma dos quadrados.', 'The length of a vector is not the sum of its coordinates. Use the root of the sum of squares.') },
      ],
      conferir: (p, v, U) => {
        const [x, y] = v.d, cruz = x * p.g[1] - y * p.g[0], ponto = x * p.g[0] + y * p.g[1];
        if (!x && !y) return { c: 'd', fb: B('Esse vetor não aponta para lugar nenhum.', 'That vector points nowhere.') };
        // meio grau de folga: (−0,38; −0,92) é (−5; −12)/13 arredondado, e serve
        if (Math.abs(cruz) <= .009 * Math.hypot(x, y) * p.h) return ponto < 0 ? null : { c: 'd', fb: B('Essa é a subida mais forte. Para descer, inverta os dois sinais.', 'That is the steepest climb. To descend, flip both signs.') };
        return { c: 'd', fb: Math.abs(ponto) <= .009 * Math.hypot(x, y) * p.h ? B('Nessa direção a altura não muda: é a curva de nível, perpendicular ao gradiente.', 'That way the height does not change: it is the contour line, perpendicular to the gradient.') : ponto < 0 ? B('Nessa direção ele desce, mas existe outra mais íngreme.', 'That way it descends, but a steeper one exists.') : B('Nessa direção a altura aumenta.', 'That way the height increases.') };
      },
      dicas: p => [
        B('O gradiente aponta para a subida mais forte. E a descida?', 'The gradient points to the steepest climb. What about the descent?'),
        B('Numa direção de comprimento 1, a mudança por metro é o produto escalar dela com o gradiente.', 'In a direction of length 1, the change per metre is its dot product with the gradient.'),
        B(`O comprimento do gradiente é $sqrt(${Math.abs(p.g[0])}^2 + ${Math.abs(p.g[1])}^2) = ${p.h}$. Na descida mais forte a mudança é o oposto disso.`, `The length of the gradient is $sqrt(${Math.abs(p.g[0])}^2 + ${Math.abs(p.g[1])}^2) = ${p.h}$. On the steepest descent the change is the opposite of that.`),
      ],
      concluir: p => B(`Toda direção com ângulo maior que 90° em relação ao gradiente desce um pouco. A mais forte desce ${p.h} metros por metro, e a do cabo muda ${p.g[0] * p.u[0] + p.g[1] * p.u[1]}.`, `Every direction at more than 90° from the gradient goes down a bit. The steepest one drops ${p.h} metres per metre, and the cable one changes ${p.g[0] * p.u[0] + p.g[1] * p.u[1]}.`),
    },
    {
      id: 'passos',
      titulo: B('Três passos à mão', 'Three steps by hand'),
      gerar: r => ({ a: r.um([1, 2, 3]), b: r.um([4, 5, 6, 8]), x: r.um([4, 8, 10, -10, -8, 6]), y: r.um([2, 4, 5, -4, -5]), n: r.um([.05, .1, .2]) }),
      vale: p => p.n * p.b < 1.9 && Math.abs(1 - p.n * p.b) > .05 && Math.abs(1 - p.n * p.a) > .05 && p.x !== p.y,
      pedido: p => B(`O chão é $f(x, y) = (${p.a}x^2 + ${p.b}y^2)/2$. O robô está em $${par([p.x, p.y])}$ e usa $η = ${p.n}$. Calcule as três próximas paradas.`, `The ground is $f(x, y) = (${p.a}x^2 + ${p.b}y^2)/2$. The robot is at $${par([p.x, p.y])}$ and uses $η = ${p.n}$. Work out the next three stops.`),
      figura: (p, v) => { const M = Math.max(Math.abs(p.x), Math.abs(p.y)) + 1.5, pts = [[p.x, p.y], v.p1, v.p2, v.p3].filter(q => q?.every(Number.isFinite)); return { x: [-M, M], y: [-M, M], iguais: true, desc: B('Curvas de nível do vale e o caminho das paradas que você calculou.', 'Contour lines of the valley and the path of the stops you computed.'), itens: [...[1, 4, 12, 30, 60, 110].map(f => elipse(p.a / 2, p.b / 2, f)), { k: 'caminho', pts, cor: 'ouro' }, ...pts.map((q, i) => ({ k: 'ponto', p: q, cor: i ? 'ouro' : 'coral', rot: String(i) }))] }; },
      campos: [{ id: 'p1', t: 'vet', n: 2, rot: B('Parada 1', 'Stop 1') }, { id: 'p2', t: 'vet', n: 2, rot: B('Parada 2', 'Stop 2') }, { id: 'p3', t: 'vet', n: 2, rot: B('Parada 3', 'Stop 3') }],
      certo: p => { const q = desce(p, p.n, 3).map(l => l.map(z => red(z, 9))); return { p1: q[1], p2: q[2], p3: q[3] }; },
      erros: p => { const A = 1 - p.n * p.a, C = 1 - p.n * p.b; return [
        { c: 'p1', v: [red(p.x * (2 - A), 9), red(p.y * (2 - C), 9)], fb: B('Você somou o gradiente e subiu. Na descida ele é subtraído.', 'You added the gradient and climbed. In a descent it is subtracted.') },
        { c: 'p1', v: [red(p.x - p.a * p.x, 9), red(p.y - p.b * p.y, 9)], fb: B('Faltou multiplicar o gradiente por $η$: o robô andou o gradiente inteiro.', 'You forgot to multiply the gradient by $η$: the robot moved by the whole gradient.') },
        { c: 'p2', v: [red(p.x * (2 * A - 1), 9), red(p.y * (2 * C - 1), 9)], fb: B('Você repetiu o gradiente da primeira parada. A inclinação mudou: recalcule no ponto novo.', 'You reused the gradient of the first stop. The slope has changed: recompute it at the new point.') },
      ]; },
      dicas: p => [
        B('O gradiente aqui é simples, porque não há termo $x y$. Calcule-o no ponto atual.', 'The gradient is simple here because there is no $x y$ term. Compute it at the current point.'),
        B(`$f_x = ${p.a}x$ e $f_y = ${p.b}y$. A nova parada é $(x - ${p.n}*${p.a}x, y - ${p.n}*${p.b}y)$.`, `$f_x = ${p.a}x$ and $f_y = ${p.b}y$. The new stop is $(x - ${p.n}*${p.a}x, y - ${p.n}*${p.b}y)$.`),
        B(`Atalho: cada passo multiplica $x$ por ${red(1 - p.n * p.a)} e $y$ por ${red(1 - p.n * p.b)}.`, `Shortcut: each step multiplies $x$ by ${red(1 - p.n * p.a)} and $y$ by ${red(1 - p.n * p.b)}.`),
      ],
      concluir: p => { const C = red(1 - p.n * p.b), A = red(1 - p.n * p.a); return B(`Cada passo multiplica $x$ por ${A} e $y$ por ${C}. ${C < 0 ? 'O fator de y é negativo: o robô cruza o fundo do vale a cada passo, em zigue-zague.' : 'Os dois fatores estão entre 0 e 1: ele chega sem cruzar o fundo, e o x é o mais lento.'}`, `Each step multiplies $x$ by ${A} and $y$ by ${C}. ${C < 0 ? 'The y factor is negative: the robot crosses the valley floor at every step, zigzagging.' : 'Both factors are between 0 and 1: it arrives without crossing the floor, and x is the slowest.'}`); },
    },
    {
      id: 'limite',
      titulo: B('Até onde o passo aguenta', 'How far the step can go'),
      gerar: r => ({ a: r.um([1, 2, 3, 4]), b: r.um([5, 8, 10, 16, 20, 25, 40]) }),
      pedido: p => B(`Em $f(x, y) = (${p.a}x^2 + ${p.b}y^2)/2$, para quais $η > 0$ a descida chega ao fundo, qualquer que seja a partida? E qual $η$ faz as duas direções encolherem no mesmo ritmo, que é o melhor possível?`, `On $f(x, y) = (${p.a}x^2 + ${p.b}y^2)/2$, for which $η > 0$ does the descent reach the bottom from any start? And which $η$ makes both directions shrink at the same rate, the best possible?`),
      campos: [{ id: 'i', t: 'int', rot: B('$η$ que funciona', '$η$ that works') }, { id: 'o', t: 'num', rot: B('Melhor $η$', 'Best $η$') }, { id: 'q', t: 'num', rot: B('Fator por passo no melhor caso', 'Factor per step in the best case') }],
      certo: p => ({ i: `]0; 2/${p.b}[`, o: `2/(${p.a}+${p.b})`, q: `(${p.b}-${p.a})/(${p.b}+${p.a})` }),
      aceita: p => [{ i: `0 < x < ${2 / p.b}` }],
      erros: p => [
        { c: 'i', v: `]0; 1/${p.b}[`, fb: B('Assim ele chega, mas dá para ir além: o fator pode ser negativo, desde que o módulo fique abaixo de 1.', 'It arrives with those, but you can go further: the factor may be negative as long as its absolute value stays below 1.') },
        { c: 'i', v: `]0; 2/${p.a}[`, fb: B('Esse limite serve só para a direção $x$. A direção mais íngreme explode antes.', 'That limit suits only the $x$ direction. The steepest direction blows up first.') },
        { c: 'i', v: `]0; 2/${p.a + p.b}[`, fb: B('Essa ponta é o melhor passo, não o limite. Um pouco além dela ainda converge.', 'That end is the best step, not the limit. A little beyond it still converges.') },
        { c: 'o', v: `1/${p.b}`, fb: B('Esse $η$ zera $y$ num passo só, mas o $x$ fica lento. Iguale os módulos dos dois fatores.', 'That $η$ clears $y$ in a single step, but $x$ stays slow. Make the absolute values of the two factors equal.') },
        { c: 'q', v: `(${p.a}-${p.b})/(${p.b}+${p.a})`, fb: B('Esse é o fator de $y$, com sinal. O ritmo é o módulo dele.', 'That is the $y$ factor, with its sign. The rate is its absolute value.') },
      ],
      dicas: p => [
        B(`Os fatores por passo são $1 - ${p.a}η$ e $1 - ${p.b}η$. O que cada um precisa cumprir para a distância encolher?`, `The factors per step are $1 - ${p.a}η$ and $1 - ${p.b}η$. What must each satisfy for the distance to shrink?`),
        B(`$-1 < 1 - ${p.b}η < 1$ é a condição mais dura. No ponto ótimo, $1 - ${p.a}η = -(1 - ${p.b}η)$.`, `$-1 < 1 - ${p.b}η < 1$ is the harder condition. At the best point, $1 - ${p.a}η = -(1 - ${p.b}η)$.`),
        B(`A segunda equação dá $2 = ${p.a + p.b}η$. O fator é $1 - ${p.a}η$ com esse valor.`, `The second equation gives $2 = ${p.a + p.b}η$. The factor is $1 - ${p.a}η$ with that value.`),
      ],
      concluir: p => { const q = (p.b - p.a) / (p.b + p.a); return B(`Mesmo com o melhor passo, cada parada só reduz a distância a ${red(q * 100, 1)}% da anterior. Para ficar cem vezes mais perto são uns ${Math.ceil(Math.log(100) / -Math.log(q))} passos. Quanto mais estreito o vale, pior: por isso se normalizam os dados antes de treinar um modelo.`, `Even with the best step, each stop only cuts the distance to ${red(q * 100, 1)}% of the previous one. Getting a hundred times closer takes about ${Math.ceil(Math.log(100) / -Math.log(q))} steps. The narrower the valley, the worse: that is why data is normalised before training a model.`); },
    },
    {
      id: 'vale-errado',
      titulo: B('O vale errado', 'The wrong valley'),
      gerar: r => { const a = r.int(1, 4), b = a + r.int(1, 6); return { a, b }; },
      vale: p => p.b !== 2 * p.a && p.b < 5 * p.a + 2,
      pedido: p => B(`O perfil do cânion é $h(x) = 3x^4 ${-4 * (p.a + p.b)}x^3 + ${6 * p.a * p.b}x^2$. Ache todos os pontos de derivada zero, diga em qual deles está o fundo de verdade e, com passos bem pequenos, de quais partidas a descida para no fundo **errado**.`, `The canyon profile is $h(x) = 3x^4 ${-4 * (p.a + p.b)}x^3 + ${6 * p.a * p.b}x^2$. Find every point with zero derivative, say at which one the true bottom is and, with very small steps, from which starting points the descent stops at the **wrong** bottom.`),
      figura: p => { const h = x => 3 * x ** 4 - 4 * (p.a + p.b) * x ** 3 + 6 * p.a * p.b * x * x, v = [0, h(p.a), h(p.b)], M = Math.max(...v), m = Math.min(...v), f = Math.max(M - m, 1); return { x: [-p.a * .8, p.b * 1.25], y: [m - f * .3, M + f * .5], desc: B('O perfil do cânion, com dois fundos e um morro entre eles.', 'The canyon profile, with two bottoms and a hill between them.'), itens: [{ k: 'curva', f: h, cor: 'ouro' }] }; },
      campos: [{ id: 'c', t: 'conj', rot: B('Pontos com derivada zero (separe com ;)', 'Points with zero derivative (separate with ;)') }, { id: 'g', t: 'num', rot: B('$x$ do fundo verdadeiro', '$x$ of the true bottom') }, { id: 'i', t: 'int', rot: B('Partidas que levam ao errado', 'Starts that lead to the wrong one') }],
      certo: p => { const fundo = p.b > 2 * p.a; return { c: [0, p.a, p.b], g: fundo ? p.b : 0, i: fundo ? `]-∞; ${p.a}[` : `]${p.a}; +∞[` }; },
      erros: p => { const f = p.b > 2 * p.a; return [
        { c: 'c', v: [p.a, p.b], fb: B('Faltou um: ao dividir a equação por $x$, você perdeu a solução $x = 0$. Ponha $x$ em evidência em vez de dividir.', 'One is missing: dividing the equation by $x$ lost the solution $x = 0$. Factor $x$ out instead of dividing.') },
        { c: 'g', v: f ? 0 : p.b, fb: B('Os dois são fundos locais. Compare a altura $h$ em cada um.', 'Both are local bottoms. Compare the height $h$ at each.') },
        { c: 'g', v: p.a, fb: B('Esse é o topo do morro entre os dois vales: a derivada é zero, mas ao lado tudo desce.', 'That is the top of the hill between the valleys: the derivative is zero, but everything goes down beside it.') },
        { c: 'i', v: f ? `]${p.a}; +∞[` : `]-∞; ${p.a}[`, fb: B('Essas partidas chegam ao fundo verdadeiro. O pedido são as que param no outro.', 'Those starts reach the true bottom. The question asks for the ones that stop at the other.') },
        { c: 'i', v: f ? `]-∞; ${p.a}]` : `[${p.a}; +∞[`, fb: B('Exatamente no topo do morro a derivada é zero e o robô não sai do lugar: ele não chega a fundo nenhum.', 'Exactly at the hilltop the derivative is zero and the robot does not move: it reaches no bottom at all.') },
      ]; },
      dicas: p => [
        B('Derive e ponha $12x$ em evidência.', 'Differentiate and factor out $12x$.'),
        B(`$h\'(x) = 12x(x - ${p.a})(x - ${p.b})$. Veja o sinal em cada trecho para saber para que lado o robô vai.`, `$h\'(x) = 12x(x - ${p.a})(x - ${p.b})$. Look at the sign on each stretch to see which way the robot goes.`),
        B(`$h(0) = 0$ e $h(${p.b}) = ${p.b}^3*(${2 * p.a} - ${p.b})$. O morro em ${p.a} separa as partidas.`, `$h(0) = 0$ and $h(${p.b}) = ${p.b}^3*(${2 * p.a} - ${p.b})$. The hill at ${p.a} separates the starts.`),
      ],
      concluir: () => B('A descida acha um mínimo **local**. Só numa função **convexa**, em que nenhum segmento entre dois pontos do gráfico passa por baixo dele, o mínimo local é garantido como global. Fora disso, tente várias partidas.', 'Descent finds a **local** minimum. Only for a **convex** function, where no segment between two points of the graph dips below it, is a local minimum guaranteed to be global. Otherwise, try several starts.'),
    },
    {
      id: 'bateria',
      titulo: B('Chegar antes da bateria acabar', 'Arrive before the battery dies'),
      gerar: r => { const a = r.um([1, 2, 3]), b = a * r.um([6, 8, 10, 12]); return { a, b, x: r.um([6, 8, 10, 12]), y: r.um([1, 2, 3]) }; },
      pedido: p => { const k = Math.ceil(Math.log(100) / -Math.log((p.b - p.a) / (p.b + p.a)) * 1.12); return B(`Sem roteiro. O vale é $f(x, y) = (${p.a}x^2 + ${p.b}y^2)/2$ e a partida é $${par([p.x, p.y])}$. A bateria dá para ${k} passos. Escolha $η$ para o robô terminar com as duas coordenadas a menos de 1% do valor inicial. Diga também o passo a partir do qual ele se afastaria.`, `No script. The valley is $f(x, y) = (${p.a}x^2 + ${p.b}y^2)/2$ and the start is $${par([p.x, p.y])}$. The battery lasts ${k} steps. Choose $η$ so that the robot ends with both coordinates below 1% of their initial values. Also say the step from which it would move away.`); },
      figura: (p, v) => { const M = p.x + 2, K = Math.ceil(Math.log(100) / -Math.log((p.b - p.a) / (p.b + p.a)) * 1.12), pts = desce(p, Number.isFinite(v.n) ? v.n : 0, K).filter(q => Math.abs(q[0]) < 3 * M && Math.abs(q[1]) < 3 * M); return { x: [-M, M], y: [-p.y - 2, p.y + 2], desc: B('O caminho do robô com o passo que você escolheu.', 'The robot path with the step you chose.'), itens: [...[2, 10, 30, 70, 130].map(f => elipse(p.a / 2, p.b / 2, f)), { k: 'caminho', pts, cor: 'ouro' }, { k: 'ponto', p: [p.x, p.y], cor: 'coral', rot: B('início', 'start') }] }; },
      campos: [{ id: 'n', t: 'num', rot: B('$η$ escolhido', 'Chosen $η$') }, { id: 'm', t: 'num', rot: B('Ele se afasta acima de $η =$', 'It moves away above $η =$') }],
      livres: ['n'],
      certo: p => ({ n: `2/${p.a + p.b}`, m: `2/${p.b}` }),
      falha: p => [{ n: '0.0001' }, { n: String(2.1 / p.b) }, { n: '-0.1' }],
      erros: p => [{ c: 'm', v: `2/${p.a}`, fb: B('Esse é o limite da direção $x$. A direção $y$, mais íngreme, já teria explodido.', 'That is the limit for the $x$ direction. The steeper $y$ direction would already have blown up.') }],
      conferir: (p, v) => {
        const K = Math.ceil(Math.log(100) / -Math.log((p.b - p.a) / (p.b + p.a)) * 1.12), n = v.n;
        if (!(n > 0)) return { c: 'n', fb: B('Com $η$ zero ou negativo o robô fica parado ou sobe.', 'With $η$ zero or negative the robot stays still or climbs.') };
        const u = Math.abs(1 - n * p.a) ** K, w = Math.abs(1 - n * p.b) ** K;
        if (u < .01 && w < .01) return null;
        if (w > 1) return { c: 'n', fb: B(`Ele salta de uma parede à outra e se afasta: a cada passo o $y$ é multiplicado por ${red(1 - n * p.b, 3)}.`, `It leaps from wall to wall and moves away: each step multiplies $y$ by ${red(1 - n * p.b, 3)}.`) };
        return { c: 'n', fb: B(`Depois de ${K} passos, o $x$ ainda está a ${red(u * 100, 2)}% do valor inicial e o $y$ a ${red(w * 100, 2)}%. ${u > w ? 'A direção plana está lenta: o passo pode crescer.' : 'A direção íngreme oscila demais: o passo precisa diminuir.'}`, `After ${K} steps, $x$ is still at ${red(u * 100, 2)}% of its initial value and $y$ at ${red(w * 100, 2)}%. ${u > w ? 'The flat direction is slow: the step can grow.' : 'The steep direction swings too much: the step must shrink.'}`) };
      },
      dicas: p => [
        B('As duas direções puxam para lados opostos. Você já calculou o passo que as equilibra.', 'The two directions pull opposite ways. You already worked out the step that balances them.'),
        B('Escreva os fatores por passo das duas coordenadas e iguale os módulos.', 'Write the factor per step for each coordinate and make their absolute values equal.'),
        B(`O equilíbrio está em $2/(${p.a} + ${p.b})$. Quem dita o limite é a direção de coeficiente ${p.b}.`, `The balance is at $2/(${p.a} + ${p.b})$. The limit is set by the direction with coefficient ${p.b}.`),
      ],
      concluir: () => B('Num modelo de verdade ninguém conhece os coeficientes do vale. Tenta-se um passo, olha-se a curva de erro: subindo aos saltos, diminua; descendo devagar demais, aumente. O Raccoon.ml e o Axolotl.dl partem daí.', 'In a real model nobody knows the valley coefficients. You try a step and watch the error curve: jumping upwards, shrink it; crawling down, grow it. Raccoon.ml and Axolotl.dl start from there.'),
    },
  ],
  fecho: {
    limites: B('O gradiente é informação do ponto em que você está. Ele não sabe do penhasco adiante, do outro vale nem do platô em que tudo parece plano.', 'The gradient is information about the point where you stand. It knows nothing of the cliff ahead, the other valley or the plateau where everything looks flat.'),
    trabalho: B('Treinar modelos, calibrar simulações, ajustar parâmetros de controle. Quando um treino “não aprende”, a primeira suspeita é o tamanho do passo, e a segunda é a escala dos dados.', 'Training models, calibrating simulations, tuning control parameters. When a training run “does not learn”, suspect the step size first and the scale of the data second.'),
  },
};
