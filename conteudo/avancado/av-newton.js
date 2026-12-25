import { B, r as red } from './_base.js';

const raiz = (f, a, b) => { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

export default {
  id: 'av-newton', estrato: 'metodos', mundo: 10, quem: 'nautilus', minutos: 45,
  titulo: B('Newton contra a bissecção', 'Newton against bisection'),
  resumo: B('Deduzir o método, contar passos, achar uma partida que nunca chega e resolver uma equação real.', 'Deriving the method, counting steps, finding a start that never arrives and solving a real equation.'),
  caso: [
    B('Uma boia esférica precisa ficar com o sensor acima da água. Quanto dela afunda depende da densidade, por uma equação de terceiro grau que não se resolve isolando a letra. E são oitenta mil boias, cada uma com a sua densidade.', 'A spherical buoy must keep its sensor above water. How much of it sinks depends on its density, through a cubic equation that cannot be solved by isolating the letter. And there are eighty thousand buoys, each with its own density.'),
    B('A bissecção resolve, com uns vinte passos por boia. O método de Newton costuma resolver com quatro. Mas às vezes ele se perde para sempre, e é preciso saber quando.', 'Bisection does it, with about twenty steps per buoy. Newton’s method usually needs four. But sometimes it gets lost forever, and you need to know when.'),
  ],
  ideia: [
    B('A bissecção só olha o **sinal** de $f$: a cada passo o intervalo cai pela metade. Newton usa também a **inclinação**: troca a curva pela reta tangente e vai até onde a reta cruza o zero.', 'Bisection only looks at the **sign** of $f$: each step halves the interval. Newton also uses the **slope**: it replaces the curve with its tangent line and goes to where the line crosses zero.'),
    B('A tangente em $x_n$ é $y = f(x_n) + f\'(x_n)(x - x_n)$. Pondo $y = 0$ e isolando $x$: $$x_{n + 1} = x_n - f(x_n)/(f\'(x_n))$$', 'The tangent at $x_n$ is $y = f(x_n) + f\'(x_n)(x - x_n)$. Setting $y = 0$ and isolating $x$: $$x_{n + 1} = x_n - f(x_n)/(f\'(x_n))$$'),
    B('**Por que é tão rápido?** Se $f\'$ não é zero na raiz, então perto dela a curva e a tangente diferem por algo do tamanho do quadrado da distância. O erro novo é perto de uma constante vezes o erro antigo **ao quadrado**: 0.01 vira 0.0001, que vira 0.00000001. O número de casas certas dobra a cada passo.', '**Why is it so fast?** If $f\'$ is not zero at the root, then near it the curve and the tangent differ by something the size of the squared distance. The new error is about a constant times the old error **squared**: 0.01 becomes 0.0001, which becomes 0.00000001. The number of correct digits doubles at every step.'),
    B('**Quando falha.** Se $f\'(x_n)$ é zero, a tangente é horizontal e nunca cruza o eixo. Se é quase zero, o salto vai longe demais. E há partidas que entram em ciclo. A bissecção não tem nada disso, desde que a função seja contínua e o sinal troque nas pontas.', '**When it fails.** If $f\'(x_n)$ is zero, the tangent is horizontal and never crosses the axis. If it is nearly zero, the jump goes too far. And some starts fall into a cycle. Bisection has none of this, as long as the function is continuous and the sign changes between the ends.'),
  ],
  exemplo: {
    titulo: B('$sqrt(2)$ em três passos', '$sqrt(2)$ in three steps'),
    passos: [
      B('Quero a raiz de $f(x) = x^2 - 2$. A derivada é $2x$, e parto de $x_0 = 1$.', 'I want the root of $f(x) = x^2 - 2$. The derivative is $2x$, and I start at $x_0 = 1$.'),
      B('$x_1 = 1 - (1 - 2)/2 = 3/2$.', '$x_1 = 1 - (1 - 2)/2 = 3/2$.'),
      B('$x_2 = 3/2 - (9/4 - 2)/3 = 17/12 ≈ 1.41667$.', '$x_2 = 3/2 - (9/4 - 2)/3 = 17/12 ≈ 1.41667$.'),
      B('$x_3 = 577/408 ≈ 1.414216$. O valor verdadeiro começa com 1.414214: o erro já está na sexta casa.', '$x_3 = 577/408 ≈ 1.414216$. The true value starts with 1.414214: the error is already in the sixth decimal.'),
    ],
  },
  exercicios: [
    {
      id: 'deduzir',
      titulo: B('A receita da raiz', 'The root recipe'),
      gerar: r => ({ a: r.um([3, 5, 6, 7, 10, 11, 13]), n: r.um([2, 3]), x0: r.int(2, 4) }),
      vale: p => p.x0 ** p.n !== p.a,
      pedido: p => B(`Para achar $a^(1/${p.n})$, use $f(x) = x^${p.n} - a$. Escreva o próximo valor $N(x) = x - f(x)/f\'(x)$ em função de $x$ e $a$. Depois, com $a = ${p.a}$ e partida $x_0 = ${p.x0}$, dê $x_1$ e $x_2$. Frações exatas são aceitas.`, `To find $a^(1/${p.n})$, use $f(x) = x^${p.n} - a$. Write the next value $N(x) = x - f(x)/f\'(x)$ in terms of $x$ and $a$. Then, with $a = ${p.a}$ and start $x_0 = ${p.x0}$, give $x_1$ and $x_2$. Exact fractions are accepted.`),
      figura: (p, v) => ({ x: [0, p.x0 + 1.5], y: [-p.a - 1, (p.x0 + 1) ** p.n - p.a], desc: B('A curva, a tangente na partida e o ponto em que ela cruza o eixo.', 'The curve, the tangent at the start and the point where it crosses the axis.'), itens: [{ k: 'curva', f: x => x ** p.n - p.a, cor: 'ouro' }, { k: 'curva', f: x => p.x0 ** p.n - p.a + p.n * p.x0 ** (p.n - 1) * (x - p.x0), cor: 'mar' }, { k: 'ponto', p: [p.x0, 0], cor: 'coral', rot: '0' }, ...[v.x1, v.x2].map((x, i) => (Number.isFinite(x) ? { k: 'ponto', p: [x, 0], cor: 'ouro', rot: String(i + 1) } : null)).filter(Boolean)] }),
      campos: [{ id: 'N', t: 'expr', vars: ['x', 'a'], rot: B('$N(x)$', '$N(x)$') }, { id: 'x1', t: 'num', rot: B('$x_1$', '$x_1$') }, { id: 'x2', t: 'num', rot: B('$x_2$', '$x_2$') }],
      certo: p => { const N = x => ((p.n - 1) * x + p.a / x ** (p.n - 1)) / p.n; return { N: `x-(x^${p.n}-a)/(${p.n}x^${p.n - 1})`, x1: `(${p.n - 1}*${p.x0}+${p.a}/${p.x0}^${p.n - 1})/${p.n}`, x2: N(N(p.x0)) }; },
      aceita: p => [{ N: p.n === 2 ? '(x+a/x)/2' : '(2x+a/x^2)/3' }],
      erros: p => { const f = p.x0 ** p.n - p.a, d = p.n * p.x0 ** (p.n - 1); return [
        { c: 'N', v: `x+(x^${p.n}-a)/(${p.n}x^${p.n - 1})`, fb: B('O sinal do ajuste está trocado: se $f$ e a inclinação são positivas, a raiz fica à esquerda.', 'The sign of the correction is flipped: if $f$ and the slope are positive, the root lies to the left.') },
        { c: 'N', v: `x-(${p.n}x^${p.n - 1})/(x^${p.n}-a)`, fb: B('A fração está invertida: é $f$ dividido por $f\'$.', 'The fraction is upside down: it is $f$ divided by $f\'$.') },
        { c: 'N', v: `(x^${p.n}-a)/(${p.n}x^${p.n - 1})`, fb: B('Esse é o tamanho do ajuste. O próximo valor é $x$ menos ele.', 'That is the size of the correction. The next value is $x$ minus it.') },
        { c: 'x1', v: `${p.x0}+(${f})/${d}`, fb: B('O ajuste entrou somando. Ele é subtraído.', 'The correction was added. It must be subtracted.') },
      ]; },
      dicas: p => [
        B(`$f\'(x) = ${p.n}x^${p.n - 1}$, porque $a$ é um número fixo.`, `$f\'(x) = ${p.n}x^${p.n - 1}$, because $a$ is a fixed number.`),
        B(`$N(x) = x - (x^${p.n} - a)/(${p.n}x^${p.n - 1})$. Substitua $x = ${p.x0}$ e $a = ${p.a}$.`, `$N(x) = x - (x^${p.n} - a)/(${p.n}x^${p.n - 1})$. Substitute $x = ${p.x0}$ and $a = ${p.a}$.`),
        B(`$x_1 = ${p.x0} - (${p.x0 ** p.n - p.a})/${p.n * p.x0 ** (p.n - 1)}$. Para $x_2$, repita com o valor inteiro de $x_1$, sem arredondar.`, `$x_1 = ${p.x0} - (${p.x0 ** p.n - p.a})/${p.n * p.x0 ** (p.n - 1)}$. For $x_2$, repeat with the full value of $x_1$, unrounded.`),
      ],
      concluir: p => p.n === 2 ? B('Simplificado: $(x + a/x)/2$, a média entre o chute e $a$ dividido por ele. Se um é grande demais, o outro é pequeno demais. Os babilônios já calculavam raízes assim.', 'Simplified: $(x + a/x)/2$, the average of the guess and $a$ divided by it. If one is too big, the other is too small. The Babylonians already computed roots this way.') : B('Simplificado: $(2x + a/x^2)/3$, uma média em que o chute pesa dois e a correção pesa um.', 'Simplified: $(2x + a/x^2)/3$, an average in which the guess weighs two and the correction weighs one.'),
    },
    {
      id: 'corrida',
      titulo: B('A corrida até a precisão', 'The race to precision'),
      gerar: r => ({ L: r.int(1, 8), k: r.int(6, 12), K: r.um([1, 2, 4]), e0: r.um([.1, .05, .2]) }),
      vale: p => { const q = Math.log2(p.L * 10 ** p.k); if (Math.abs(q - Math.round(q)) < .02 || p.K * p.e0 >= .85) return false; let e = p.e0, n = 0; while (e > 10 ** -p.k) { e = p.K * e * e; n++; if (Math.abs(Math.log10(e) + p.k) < .1) return false; } return n > 2; },
      pedido: p => B(`Quero a raiz com erro de no máximo $10^(-${p.k})$. A bissecção começa num intervalo de tamanho ${p.L}. Quantos cortes ao meio deixam o **intervalo** com esse tamanho ou menos? Newton começa com erro ${p.e0}, e cada erro novo é ${p.K} vezes o quadrado do anterior. Quantos passos ele precisa? E quantos cortes a mais, aproximadamente, cada casa decimal extra custa à bissecção?`, `I want the root with an error of at most $10^(-${p.k})$. Bisection starts from an interval of length ${p.L}. How many halvings bring the **interval** to that size or less? Newton starts with error ${p.e0}, and each new error is ${p.K} times the square of the previous one. How many steps does it need? And about how many **extra** halvings does each additional decimal digit cost bisection?`),
      campos: [{ id: 'b', t: 'num', rot: B('Cortes da bissecção', 'Bisection halvings') }, { id: 'n', t: 'num', rot: B('Passos de Newton', 'Newton steps') }, { id: 'c', t: 'num', tol: .13, rot: B('Cortes por casa decimal (com uma casa)', 'Halvings per decimal digit (to one decimal)') }],
      certo: p => { let e = p.e0, n = 0; while (e > 10 ** -p.k) { e = p.K * e * e; n++; } return { b: Math.ceil(Math.log2(p.L * 10 ** p.k)), n, c: 'log2(10)' }; },
      erros: p => { let e = p.e0, n = 0; while (e > 10 ** -p.k) { e = p.K * e * e; n++; } return [
        { c: 'b', v: Math.floor(Math.log2(p.L * 10 ** p.k)), fb: B('Com esse número o intervalo ainda está um pouco grande. Arredonde para cima.', 'With that number the interval is still slightly too large. Round up.') },
        ...(p.L > 1 && Math.ceil(Math.log2(10 ** p.k)) !== Math.ceil(Math.log2(p.L * 10 ** p.k)) && Math.ceil(Math.log2(10 ** p.k)) !== Math.floor(Math.log2(p.L * 10 ** p.k)) ? [{ c: 'b', v: Math.ceil(Math.log2(10 ** p.k)), fb: B(`O intervalo começa com ${p.L}, não com 1.`, `The interval starts at ${p.L}, not 1.`) }] : []),
        { c: 'n', v: n - 1, fb: B('Falta um: escreva a sequência de erros e pare no primeiro que cumpre a exigência.', 'One short: write the sequence of errors and stop at the first that meets the requirement.') },
        { c: 'c', v: 1, fb: B('Cada corte divide o erro por 2. Uma casa decimal pede que ele seja dividido por 10.', 'Each halving divides the error by 2. One decimal digit requires dividing it by 10.') },
        { c: 'c', v: 3, fb: B('Três cortes dividem o erro por 8, e falta um pouco para 10. Responda com uma casa decimal.', 'Three halvings divide the error by 8, slightly short of 10. Answer to one decimal.') },
        { c: 'c', v: 4, fb: B('Quatro cortes dividem o erro por 16, mais do que 10. Em média, ao longo de muitas casas, são menos que quatro.', 'Four halvings divide the error by 16, more than 10. On average, over many digits, it is fewer than four.') },
        { c: 'c', v: 10, fb: B('São os cortes necessários para dividir por 10, e cada um divide por 2.', 'It is the number of halvings needed to divide by 10, and each one divides by 2.') },
      ]; },
      dicas: p => [
        B(`Depois de $n$ cortes, o intervalo mede $${p.L}/2^n$.`, `After $n$ halvings, the interval measures $${p.L}/2^n$.`),
        B(`Resolva $2^n ≥ ${p.L}*10^${p.k}$: $n ≥ log2(${p.L}*10^${p.k})$. Para Newton, faça a lista: ${p.e0}, ${red(p.K * p.e0 ** 2, 8)}, e siga.`, `Solve $2^n ≥ ${p.L}*10^${p.k}$: $n ≥ log2(${p.L}*10^${p.k})$. For Newton, make the list: ${p.e0}, ${red(p.K * p.e0 ** 2, 8)}, and go on.`),
        B(`$log2(10) ≈ 3.32$ cortes por casa. Então são cerca de $${p.k}*3.32$, mais o que o tamanho inicial pede.`, `$log2(10) ≈ 3.32$ halvings per digit. So about $${p.k}*3.32$, plus what the initial length asks for.`),
      ],
      concluir: () => B('A bissecção ganha um número fixo de casas por passo; Newton dobra as que já tem. Mas cada passo de Newton também calcula a derivada, então conte o custo total antes de escolher.', 'Bisection gains a fixed number of digits per step; Newton doubles the ones it has. But each Newton step also computes the derivative, so count the total cost before choosing.'),
    },
    {
      id: 'ciclo',
      titulo: B('A partida que nunca chega', 'The start that never arrives'),
      gerar: r => ({ c: r.int(1, 7) }),
      pedido: p => { const { c } = p; return B(`Newton em $f(x) = x^3 - ${2 * c * c}x + ${2 * c ** 3}$. Parta de $x_0 = 0$ e calcule $x_1$ e $x_2$. O que acontece a partir daí? Ache também as partidas em que o método nem consegue dar o primeiro passo.`, `Newton on $f(x) = x^3 - ${2 * c * c}x + ${2 * c ** 3}$. Start at $x_0 = 0$ and compute $x_1$ and $x_2$. What happens from then on? Also find the starting points from which the method cannot even take its first step.`); },
      figura: p => ({ x: [-2.2 * p.c, 1.8 * p.c], y: [-2.5 * p.c ** 3, 4 * p.c ** 3], desc: B('A curva cruza o eixo uma vez, à esquerda, e tem um vale que não chega ao zero.', 'The curve crosses the axis once, on the left, and has a valley that does not reach zero.'), itens: [{ k: 'curva', f: x => x ** 3 - 2 * p.c ** 2 * x + 2 * p.c ** 3, cor: 'ouro' }] }),
      campos: [
        { id: 'x1', t: 'num', rot: B('$x_1$', '$x_1$') }, { id: 'x2', t: 'num', rot: B('$x_2$', '$x_2$') },
        { id: 'o', t: 'op', rot: B('Daí em diante', 'From then on'), ops: [['ciclo', B('repete os mesmos dois valores', 'it repeats the same two values')], ['raiz', B('chega à raiz, só que devagar', 'it reaches the root, only slowly')], ['foge', B('se afasta cada vez mais', 'it moves further and further away')]] },
        { id: 'z', t: 'conj', rot: B('Partidas impossíveis (separe com ;)', 'Impossible starts (separate with ;)') },
      ],
      certo: p => ({ x1: p.c, x2: 0, o: 'ciclo', z: [p.c * Math.sqrt(2 / 3), -p.c * Math.sqrt(2 / 3)] }),
      erros: p => [
        { c: 'x1', v: -p.c, fb: B(`Cuidado com os sinais: $f(0) = ${2 * p.c ** 3}$ e $f\'(0) = -${2 * p.c * p.c}$. Menos com menos.`, `Watch the signs: $f(0) = ${2 * p.c ** 3}$ and $f\'(0) = -${2 * p.c * p.c}$. Minus times minus.`) },
        { c: 'o', v: 'raiz', fb: B('Calcule $x_3$: você está de novo no ponto de partida, com a mesma tangente.', 'Compute $x_3$: you are back at the starting point, with the same tangent.') },
        { c: 'o', v: 'foge', fb: B('Os valores não crescem. Compare $x_2$ com $x_0$.', 'The values do not grow. Compare $x_2$ with $x_0$.') },
        { c: 'z', v: [p.c * Math.sqrt(2 / 3)], fb: B('Um deles é esse. A equação $f\'(x) = 0$ tem um quadrado: há outra solução, do lado negativo.', 'That is one of them. The equation $f\'(x) = 0$ has a square: there is another solution, on the negative side.') },
      ],
      dicas: p => [
        B('O primeiro passo é impossível quando a fórmula divide por zero. Onde isso acontece?', 'The first step is impossible when the formula divides by zero. Where does that happen?'),
        B(`$f\'(x) = 3x^2 - ${2 * p.c * p.c}$. Em $x = 0$: $x_1 = 0 - ${2 * p.c ** 3}/(-${2 * p.c * p.c})$.`, `$f\'(x) = 3x^2 - ${2 * p.c * p.c}$. At $x = 0$: $x_1 = 0 - ${2 * p.c ** 3}/(-${2 * p.c * p.c})$.`),
        B(`$x_1 = ${p.c}$, e daí $f(${p.c}) = ${p.c ** 3}$ e $f\'(${p.c}) = ${p.c * p.c}$. As partidas impossíveis são $x^2 = ${2 * p.c * p.c}/3$.`, `$x_1 = ${p.c}$, and there $f(${p.c}) = ${p.c ** 3}$ and $f\'(${p.c}) = ${p.c * p.c}$. The impossible starts satisfy $x^2 = ${2 * p.c * p.c}/3$.`),
      ],
      concluir: p => B(`Zero, ${p.c}, zero, ${p.c}: o programa roda até a energia acabar. Todo código de Newton precisa de um limite de passos. Os bons guardam um intervalo com troca de sinal e, se o salto cai fora dele, fazem um corte de bissecção.`, `Zero, ${p.c}, zero, ${p.c}: the program runs until the power goes out. Every Newton code needs a step limit. Good ones keep an interval with a sign change and, if the jump lands outside it, take a bisection step instead.`),
    },
    {
      id: 'boia',
      titulo: B('Quanto a boia afunda', 'How deep the buoy sits'),
      gerar: r => ({ R: r.um([.5, 1, 2, 3, .4]), d: r.um([.15, .2, .25, .3, .35, .4, .6, .65, .7, .8]) }),
      pedido: p => B(`O caso das boias. Uma esfera de raio $R = ${p.R}$ m afunda até a profundidade $h$. O volume submerso é $pi h^2(3R - h)/3$, o volume da esfera é $4 pi R^3/3$, e a boia flutua quando a fração submersa é igual à sua densidade relativa, ${p.d}. Escreva uma equação $f(h) = 0$, sem denominador com $h$, e ache $h$ com três casas decimais.`, `The buoy case. A sphere of radius $R = ${p.R}$ m sinks to depth $h$. The submerged volume is $pi h^2(3R - h)/3$, the volume of the sphere is $4 pi R^3/3$, and the buoy floats when the submerged fraction equals its relative density, ${p.d}. Write an equation $f(h) = 0$, with no $h$ in a denominator, and find $h$ to three decimals.`),
      figura: (p, v) => { const h = Number.isFinite(v.h) ? Math.max(0, Math.min(2 * p.R, v.h)) : p.R; return { x: [-2 * p.R, 2 * p.R], y: [-2.2 * p.R, 2.2 * p.R], iguais: true, semEixos: true, desc: B('Uma esfera flutuando: a linha da água e a profundidade que você calculou.', 'A floating sphere: the water line and the depth you computed.'), itens: [{ k: 'param', f: t => [p.R * Math.cos(t), p.R - h + p.R * Math.sin(t)], de: 0, ate: 6.2832, cor: 'ouro' }, { k: 'seg', a: [-2 * p.R, 0], b: [2 * p.R, 0], cor: 'mar' }, { k: 'seg', a: [0, 0], b: [0, -h], cor: 'coral' }, { k: 'ponto', p: [0, -h], cor: 'coral', rot: 'h' }] }; },
      campos: [{ id: 'f', t: 'expr', vars: ['h'], rot: B('$f(h)$, que deve ser zero', '$f(h)$, which must be zero') }, { id: 'h', t: 'num', tol: 6e-4, rot: B('$h$ em metros', '$h$ in metres') }],
      livres: ['f'],
      certo: p => ({ f: `h^3-${3 * p.R}h^2+${red(4 * p.R ** 3 * p.d)}`, h: red(raiz(h => h ** 3 - 3 * p.R * h * h + 4 * p.R ** 3 * p.d, 0, 2 * p.R), 5) }),
      aceita: p => [{ f: `h^2(3*${p.R}-h)/(4*${p.R}^3)-${p.d}` }],
      falha: p => [{ f: 'h' }, { f: `h^3-${3 * p.R}h^2` }, { f: '0' }],
      erros: p => [
        { c: 'h', v: red(2 * p.R * p.d, 6), fb: B('Essa conta supõe que a altura cresce junto com o volume, como num cilindro. A esfera é estreita embaixo e larga no meio.', 'That assumes height grows in step with volume, as in a cylinder. The sphere is narrow at the bottom and wide in the middle.') },
        { c: 'h', v: red(2 * p.R - raiz(h => h ** 3 - 3 * p.R * h * h + 4 * p.R ** 3 * p.d, 0, 2 * p.R), 5), fb: B('Essa é a parte que fica **acima** da água.', 'That is the part **above** the water.') },
      ],
      conferir: (p, v, U) => {
        const g = h => h ** 3 - 3 * p.R * h * h + 4 * p.R ** 3 * p.d, F = h => U.avaliar(v.f, { h }), pts = [.13, .37, .81, 1.29, 1.77].map(q => q * p.R), k = F(pts[0]) / g(pts[0]);
        if (pts.every(h => U.pertoDe(F(h), 0))) return { c: 'f', fb: B('Essa expressão é zero sempre, então não diz nada sobre $h$.', 'That expression is always zero, so it says nothing about $h$.') };
        if (Number.isFinite(k) && k !== 0 && pts.every(h => U.pertoDe(F(h), k * g(h), 1e-6))) return null;
        const h = raiz(g, 0, 2 * p.R);
        return { c: 'f', fb: Math.abs(F(h)) < 1e-6 ? B('Ela zera na profundidade certa, mas não é a equação do equilíbrio: tem outra forma longe dali. Monte a partir dos volumes.', 'It is zero at the right depth, but it is not the equilibrium equation: it has another shape elsewhere. Build it from the volumes.') : B(`Na profundidade de equilíbrio essa expressão vale ${red(F(h), 4)}, e deveria ser zero. Confira: submerso = ${p.d} vezes o total.`, `At the equilibrium depth that expression equals ${red(F(h), 4)}, and it should be zero. Check: submerged = ${p.d} times the total.`) };
      },
      dicas: p => [
        B('Iguale os volumes: o submerso é a densidade vezes o total. O $pi/3$ aparece dos dois lados.', 'Match the volumes: the submerged one is the density times the total. The $pi/3$ appears on both sides.'),
        B(`$h^2(3*${p.R} - h) = ${p.d}*4*${p.R}^3$. Passe tudo para um lado e derive: $f\'(h) = 3h^2 - ${red(6 * p.R)}h$.`, `$h^2(3*${p.R} - h) = ${p.d}*4*${p.R}^3$. Move everything to one side and differentiate: $f\'(h) = 3h^2 - ${red(6 * p.R)}h$.`),
        B(`$f(h) = h^3 - ${red(3 * p.R)}h^2 + ${red(4 * p.R ** 3 * p.d)}$. Parta de $h = ${p.R}$, o meio da esfera. Em 0 e em ${2 * p.R} a derivada é zero: evite.`, `$f(h) = h^3 - ${red(3 * p.R)}h^2 + ${red(4 * p.R ** 3 * p.d)}$. Start at $h = ${p.R}$, the middle of the sphere. At 0 and ${2 * p.R} the derivative is zero: avoid them.`),
      ],
      concluir: p => B(`A equação tem três raízes reais, e só uma está entre 0 e ${2 * p.R} m. As outras são soluções da conta que não existem no mar. Partir do meio da esfera leva sempre à certa.`, `The equation has three real roots, and only one lies between 0 and ${2 * p.R} m. The others solve the algebra but do not exist at sea. Starting from the middle of the sphere always leads to the right one.`),
    },
  ],
  fecho: {
    limites: B('Newton precisa da derivada e de uma partida razoável. Em raiz dupla, como a de $(x - 1)^2$, ele perde a pressa e passa a ganhar uma casa a cada três ou quatro passos.', 'Newton needs the derivative and a reasonable start. At a double root, such as that of $(x - 1)^2$, it loses its speed and gains a digit only every three or four steps.'),
    trabalho: B('Taxa interna de retorno, simulação de circuitos, equações de estado, ajuste por máxima verossimilhança. `scipy.optimize.brentq` mistura bissecção com saltos rápidos e é a escolha segura quando você tem um intervalo.', 'Internal rate of return, circuit simulation, equations of state, maximum likelihood fitting. `scipy.optimize.brentq` mixes bisection with fast jumps and is the safe choice when you have an interval.'),
  },
};
