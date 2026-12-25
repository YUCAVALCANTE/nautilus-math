// Nível avançado: a parede de amonites. Sete camadas de rocha, da mais recente à mais antiga; cada fóssil é uma missão.
// A lista leve (o que o mapa mostra) fica aqui; o conteúdo de cada missão só é baixado quando ela abre.
import { B } from '../../js/jogo/avancado/algebra.js';

export const CAMADAS = [
  { id: 'sistemas', nome: B('Sistemas', 'Systems'), era: B('Cretáceo Superior · 75 milhões de anos', 'Late Cretaceous · 75 million years'), missoes: ['av-sistemas', 'av-inversa'] },
  { id: 'acaso', nome: B('Acaso', 'Chance'), era: B('Cretáceo Superior · 95 milhões de anos', 'Late Cretaceous · 95 million years'), missoes: ['av-contagem', 'av-bayes'] },
  { id: 'provas', nome: B('Provas', 'Proofs'), era: B('Jurássico Superior · 160 milhões de anos', 'Late Jurassic · 160 million years'), missoes: ['av-quantificadores', 'av-inducao'] },
  { id: 'mudanca', nome: B('Mudança', 'Change'), era: B('Jurássico Inferior · 180 milhões de anos', 'Early Jurassic · 180 million years'), missoes: ['av-derivada', 'av-gradiente', 'av-integral'] },
  { id: 'metodos', nome: B('Métodos', 'Methods'), era: B('Jurássico Inferior · 195 milhões de anos', 'Early Jurassic · 195 million years'), missoes: ['av-newton', 'av-flutuante'] },
  { id: 'estrutura', nome: B('Estrutura', 'Structure'), era: B('Triássico Médio · 240 milhões de anos', 'Middle Triassic · 240 million years'), missoes: ['av-autovetores', 'av-restos'] },
  { id: 'projeto', nome: B('Projeto', 'Project'), era: B('Devoniano Superior · 375 milhões de anos', 'Late Devonian · 375 million years'), missoes: ['av-projeto'] },
];

// O fóssil de cada missão. `arte`: o desenho em img/generativa; `mundo`: a câmara da concha que o abre (11 = os dez mundos);
// `n`: quantos exercícios há. Título, minutos e mundo repetem os da missão, e um teste confere que são iguais.
const NOTAS = {
  baculites: B('Nasceu enrolado e cresceu quase em linha reta.', 'It hatched coiled and grew almost in a straight line.'),
  placenticeras: B('Boa parte da amolita, a gema colorida do Canadá, vem de conchas como esta.', 'Much of the world’s ammolite, Canada’s coloured gem, comes from shells like this one.'),
  turrilites: B('Enrolado em torre, como um caracol, mas parente das lulas.', 'Coiled into a tower like a snail, yet a relative of squid.'),
  scaphites: B('Começa enrolado, estica e termina num gancho.', 'It starts coiled, straightens out and ends in a hook.'),
  cardioceras: B('As costelas avançam em ponta até uma quilha que lembra uma corda.', 'Its ribs sweep forward to a keel that looks like a rope.'),
  perisphinctes: B('Cada costela se divide perto da borda da concha.', 'Each rib splits near the edge of the shell.'),
  dactylioceras: B('Em Whitby, na Inglaterra, a lenda dizia que eram cobras transformadas em pedra.', 'In Whitby, England, legend had it that these were snakes turned to stone.'),
  hildoceras: B('O nome homenageia Santa Hilda, abadessa de Whitby.', 'Named after Saint Hilda, abbess of Whitby.'),
  harpoceras: B('As costelas têm forma de foice, e é isso que o nome diz em grego.', 'Its ribs are sickle-shaped, which is what the name says in Greek.'),
  asteroceras: B('De costelas fortes, aparece nas falésias de Lyme Regis, na Inglaterra.', 'Strongly ribbed, it turns up in the cliffs of Lyme Regis, England.'),
  promicroceras: B('Do tamanho de uma moeda, aparece aos montes na mesma rocha.', 'About the size of a coin, it turns up in crowds in the same rock.'),
  ceratites: B('É um ceratite, do grupo que veio antes dos amonites propriamente ditos. As suturas têm curvas lisas de um lado e serrilhadas do outro, no meio do caminho até as fractais.', 'A ceratite, from the group that came before the ammonites proper. Its sutures are smooth on one side and toothed on the other, halfway to the fractal ones.'),
  ptychites: B('Concha arredondada e quase fechada, dos mares do Triássico Médio.', 'A rounded, nearly closed shell from the seas of the Middle Triassic.'),
  manticoceras: B('O mais antigo desta parede: um goniatite, primo distante dos amonites. As suturas ainda são ondas simples.', 'The oldest on this wall: a goniatite, a distant cousin of the ammonites. Its sutures are still simple waves.'),
};
const F = (arte, especie, mundo, minutos, n, pt, en) => ({ arte, especie, mundo, minutos, n, titulo: B(pt, en), nota: NOTAS[arte] });
export const FOSSEIS = {
  'av-sistemas': F('baculites', 'Baculites', 4, 45, 5, 'Resolver sem chute', 'Solving without guessing'),
  'av-inversa': F('placenticeras', 'Placenticeras', 4, 45, 5, 'A matriz que desfaz', 'The matrix that undoes'),
  'av-contagem': F('turrilites', 'Turrilites', 2, 45, 5, 'Contar sem listar', 'Counting without listing'),
  'av-bayes': F('scaphites', 'Scaphites', 1, 45, 5, 'Chance e evidência', 'Chance and evidence'),
  'av-quantificadores': F('cardioceras', 'Cardioceras', 2, 45, 5, 'Para todo, existe e o contraexemplo', 'For all, there exists and the counterexample'),
  'av-inducao': F('perisphinctes', 'Perisphinctes', 2, 50, 6, 'A escada da indução', 'The induction ladder'),
  'av-derivada': F('dactylioceras', 'Dactylioceras', 8, 45, 5, 'As regras da derivada', 'The rules of the derivative'),
  'av-gradiente': F('hildoceras', 'Hildoceras', 8, 50, 6, 'Descer em duas direções', 'Descending in two directions'),
  'av-integral': F('harpoceras', 'Harpoceras', 8, 45, 5, 'Somar fatias', 'Adding up slices'),
  'av-newton': F('asteroceras', 'Asteroceras', 10, 45, 4, 'Newton contra a bissecção', 'Newton against bisection'),
  'av-flutuante': F('promicroceras', 'Promicroceras', 10, 45, 5, 'O número que não cabe', 'The number that does not fit'),
  'av-autovetores': F('ceratites', 'Ceratites', 5, 50, 5, 'Direções que não giram', 'Directions that do not turn'),
  'av-restos': F('ptychites', 'Ptychites', 5, 50, 5, 'Restos que voltam', 'Remainders that return'),
  'av-projeto': F('manticoceras', 'Manticoceras', 11, 90, 5, 'Do problema ao modelo', 'From the problem to the model'),
};
export const ORDEM = CAMADAS.flatMap(c => c.missoes);
