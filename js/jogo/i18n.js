// Nautilus.math: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l) { lang = l === 'en' ? 'en' : 'pt'; document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'; }
export const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? '');
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Nautilus.math · Jogar', voltarMapa: 'Voltar ao mapa', ajustes: 'Ajustes', fechar: 'Fechar',
    antesTitulo: 'Antes de começar', antesLead: 'Você vai explorar um mar em que as formas são objetos matemáticos: cardumes viram conjuntos, correntes viram vetores e a concha muda de forma com matrizes. Não precisa saber programar.',
    antesComo: 'Como funciona uma missão', antes1: 'Observar: Nautilus, Axiom ou Delta mostram um problema no laboratório.', antes2: 'Prever: antes de mexer, você registra um palpite. Errar o palpite não custa nada.', antes3: 'Manipular: arraste, pinte, gire, ou digite os valores.', antes4: 'Comparar: o resultado aparece ao lado da definição.', antes5: 'Justificar: um caso novo, sem copiar, para ver se a ideia ficou.',
    antesDicas: 'Bom saber', antesD1: 'Tudo o que se arrasta também se faz pelo teclado ou digitando números.', antesD2: 'As pistas vêm em degraus: uma pergunta, depois onde olhar, por fim um exemplo comentado.', antesD3: 'Respostas como √20 ou 4,47 valem as duas: o jogo entende raiz, fração e vírgula.', antesD4: 'Seu progresso fica salvo neste navegador. Com a conta, ele vai para a nuvem.',
    comecarZero: 'Começar do zero', jaJoguei: 'Ver o mapa', rever: 'Antes de começar',
    continuarDeOnde: 'Continuar de onde parou', etapaDe: 'etapa {a} de {b}', laboratorio: 'Laboratório {n}',
    nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', nivel1: 'Reconhecer', nivel2: 'Aplicar', nivel3: 'Transferir', xp: '{n} XP',
    licaoTitulo: 'Antes da missão: exemplo resolvido', licaoIdeia: 'A ideia', exemploResolvido: 'Exemplo resolvido', proximoPasso: 'Mostrar o próximo passo', confira: 'Confira se ficou claro', comecarMissao: 'Começar a missão', pularLicao: 'Já sei isso, pular a lição',
    previsao: 'Seu palpite', registrarPrevisao: 'Registrar palpite', previsaoFeita: 'Palpite registrado: {n}.', previsaoPede: 'Registre um palpite primeiro. Errar não tira ponto: é para comparar depois.',
    mPrevisaoCerta: 'Seu palpite ({p}) bateu.', mPrevisaoErrada: 'Você palpitou {p}; a resposta é {n}. Vale entender a diferença: é aí que o raciocínio se ajusta.',
    resposta: 'Sua resposta', responder: 'Responder', conferir: 'Conferir', seguir: 'Seguir', ok: 'Certo!', quase: 'Quase', nao: 'Ainda não', aviso: 'Atenção',
    vazio: 'Escreva um número antes de responder.', naoNumero: 'Não reconheci “{v}” como número. Use algo como 4,47, 3/4 ou √20.', numeroGenerico: 'Ainda não é esse valor. Refaça a conta passo a passo ou abra uma pista.',
    pista: 'Preciso de uma pista ({a} de {b})', pistaN: 'Pista {n}', exemploComentado: 'Exemplo comentado',
    transfTitulo: 'Agora sem copiar', transfTx: 'Um caso novo com a mesma ideia. É aqui que dá para ver se ela ficou: tente sem abrir o exemplo completo.',
    resultadoTitulo: 'Missão concluída', nivelTitulo: 'Nível: {n}', nivelExp1: 'Você concluiu usando algum exemplo completo. Tente de novo mais tarde, sem ele, para subir de nível.', nivelExp2: 'Você resolveu as etapas sem exemplo completo. Faça a transferência sem ele para chegar a Transferir.', nivelExp3: 'Você resolveu tudo e ainda aplicou a ideia num caso novo.',
    previsoesAcertos: 'Palpites certos: {a} de {b}', erroQueEnsinou: 'O erro que mais ensinou', proximaMissao: 'Próxima missão', jogarDeNovo: 'Jogar de novo', retomando: 'Você parou aqui da última vez. Continuando de onde saiu.',
    textoMaior: 'Texto maior', contraste: 'Alto contraste', animacoes: 'Animações', sons: 'Sons das ações', apagarProgresso: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.',
    quemNautilus: 'Nautilus, explorador', quemAxiom: 'Axiom, guardião das definições', quemDelta: 'Delta, caçador de contraexemplos', etapa: 'Etapa {a} de {b}', transferencia: 'Transferência',
    erroCarregar: 'Não deu para carregar as missões. Tente atualizar a página.',
    rodape: 'Nautilus.math faz parte da Code Fauna. Gratuito e open source.',
  },
  en: {
    titulo: 'Nautilus.math · Play', voltarMapa: 'Back to the map', ajustes: 'Settings', fechar: 'Close',
    antesTitulo: 'Before you start', antesLead: 'You\'ll explore a sea where shapes are mathematical objects: shoals become sets, currents become vectors and the shell changes shape with matrices. No programming needed.',
    antesComo: 'How a mission works', antes1: 'Observe: Nautilus, Axiom or Delta show a problem in the lab.', antes2: 'Predict: before touching anything, you record a guess. A wrong guess costs nothing.', antes3: 'Manipulate: drag, shade, rotate, or type the values.', antes4: 'Compare: the result appears next to the definition.', antes5: 'Justify: a new case, without copying, to see whether the idea stuck.',
    antesDicas: 'Good to know', antesD1: 'Anything you can drag you can also do with the keyboard or by typing numbers.', antesD2: 'Hints come in steps: a question, then where to look, finally an annotated example.', antesD3: 'Answers like √20 or 4.47 both count: the game understands roots, fractions and decimals.', antesD4: 'Your progress is saved in this browser. With an account, it goes to the cloud.',
    comecarZero: 'Start from scratch', jaJoguei: 'See the map', rever: 'Before you start',
    continuarDeOnde: 'Continue where you left off', etapaDe: 'step {a} of {b}', laboratorio: 'Lab {n}',
    nova: 'New', emAndamento: 'In progress', concluida: 'Completed', nivel1: 'Recognise', nivel2: 'Apply', nivel3: 'Transfer', xp: '{n} XP',
    licaoTitulo: 'Before the mission: worked example', licaoIdeia: 'The idea', exemploResolvido: 'Worked example', proximoPasso: 'Show the next step', confira: 'Check you got it', comecarMissao: 'Start the mission', pularLicao: 'I know this, skip the lesson',
    previsao: 'Your guess', registrarPrevisao: 'Record guess', previsaoFeita: 'Guess recorded: {n}.', previsaoPede: 'Record a guess first. A wrong guess costs nothing: it\'s there to compare afterwards.',
    mPrevisaoCerta: 'Your guess ({p}) was right.', mPrevisaoErrada: 'You guessed {p}; the answer is {n}. Worth working out the difference: that\'s where your reasoning adjusts.',
    resposta: 'Your answer', responder: 'Answer', conferir: 'Check', seguir: 'Continue', ok: 'Right!', quase: 'Almost', nao: 'Not yet', aviso: 'Heads up',
    vazio: 'Type a number before answering.', naoNumero: 'I didn\'t recognise “{v}” as a number. Use something like 4.47, 3/4 or √20.', numeroGenerico: 'That\'s not the value yet. Redo the calculation step by step or open a hint.',
    pista: 'I need a hint ({a} of {b})', pistaN: 'Hint {n}', exemploComentado: 'Annotated example',
    transfTitulo: 'Now without copying', transfTx: 'A new case with the same idea. This is where you can tell whether it stuck: try without opening the full example.',
    resultadoTitulo: 'Mission complete', nivelTitulo: 'Level: {n}', nivelExp1: 'You finished using a full example. Try again later without it to level up.', nivelExp2: 'You solved the steps without a full example. Do the transfer without it to reach Transfer.', nivelExp3: 'You solved everything and applied the idea to a new case.',
    previsoesAcertos: 'Correct guesses: {a} of {b}', erroQueEnsinou: 'The mistake that taught the most', proximaMissao: 'Next mission', jogarDeNovo: 'Play again', retomando: 'You stopped here last time. Picking up where you left off.',
    textoMaior: 'Larger text', contraste: 'High contrast', animacoes: 'Animations', sons: 'Action sounds', apagarProgresso: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.',
    quemNautilus: 'Nautilus, explorer', quemAxiom: 'Axiom, keeper of definitions', quemDelta: 'Delta, counterexample hunter', etapa: 'Step {a} of {b}', transferencia: 'Transfer',
    erroCarregar: 'Couldn\'t load the missions. Try reloading the page.',
    rodape: 'Nautilus.math is part of Code Fauna. Free and open source.',
  },
};

export function t(chave, vars = {}) {
  const s = T[lang][chave] ?? T.pt[chave] ?? chave;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
export const chavesTextos = () => [Object.keys(T.pt), Object.keys(T.en)];
