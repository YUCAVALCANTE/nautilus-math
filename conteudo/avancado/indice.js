// Nível avançado: a parede de amonites. Sete camadas de rocha, da mais recente à mais antiga; cada fóssil é uma missão.
// A lista leve (o que o mapa mostra) fica aqui; o conteúdo de cada missão só é baixado quando ela abre.
import { B } from '../../js/jogo/avancado/algebra.js';

// `mundo`: a câmara da concha que abre a missão. `especie`: o amonite de verdade que a guarda.
export const CAMADAS = [
  { id: 'sistemas', nome: B('Sistemas', 'Systems'), era: B('Cretáceo · 70 milhões de anos', 'Cretaceous · 70 million years'), missoes: ['av-sistemas', 'av-inversa'] },
  { id: 'acaso', nome: B('Acaso', 'Chance'), era: B('Cretáceo · 95 milhões de anos', 'Cretaceous · 95 million years'), missoes: ['av-contagem', 'av-bayes'] },
  { id: 'provas', nome: B('Provas', 'Proofs'), era: B('Jurássico · 160 milhões de anos', 'Jurassic · 160 million years'), missoes: ['av-quantificadores', 'av-inducao'] },
  { id: 'mudanca', nome: B('Mudança', 'Change'), era: B('Jurássico · 180 milhões de anos', 'Jurassic · 180 million years'), missoes: ['av-derivada', 'av-gradiente', 'av-integral'] },
  { id: 'metodos', nome: B('Métodos', 'Methods'), era: B('Jurássico · 195 milhões de anos', 'Jurassic · 195 million years'), missoes: ['av-newton', 'av-flutuante'] },
  { id: 'estrutura', nome: B('Estrutura', 'Structure'), era: B('Triássico · 240 milhões de anos', 'Triassic · 240 million years'), missoes: ['av-autovetores', 'av-restos'] },
  { id: 'projeto', nome: B('Projeto', 'Project'), era: B('Devoniano · 375 milhões de anos', 'Devonian · 375 million years'), missoes: ['av-projeto'] },
];
