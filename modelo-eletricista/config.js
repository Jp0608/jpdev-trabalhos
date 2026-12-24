/* TUDO que muda de um cliente para o outro está aqui.
   Troque os textos, o WhatsApp e as fotos da pasta img. Não precisa mexer no resto. */
window.SITE = {
  marca: 'Davi Moreno',
  profissao: 'Eletricista',
  primeiroNome: 'Davi',
  cidade: 'Campinas e região',
  whatsapp: '',              // só números, com 55 e DDD. Ex.: 5519999998888. Vazio = o WhatsApp pergunta para quem enviar
  horario: 'Segunda a sexta, 8h às 18h. Sábado, 8h às 12h.',
  demonstracao: true,        // false quando for o site real do cliente: tira o aviso do rodapé
  cobre: '#e08347',          // cor de destaque

  fatos: [
    ['14 anos', 'trabalhando com elétrica'],
    ['NR-10', 'treinamento de segurança em dia'],
    ['NBR 5410', 'a norma que guia cada instalação'],
  ],

  servicos: [
    { nome: 'Quadro de luz', foto: 'quadro', texto: 'Montagem, troca e organização do quadro, com DR, DPS e cada circuito identificado.' },
    { nome: 'Instalação e reforma', foto: 'instala', texto: 'Fiação nova, tomadas, pontos de luz e chuveiro. Para obra do zero ou para a casa que já está de pé.' },
    { nome: 'Iluminação', foto: 'luz', texto: 'Pendentes, spots, trilhos e fitas de LED, com a luz pensada para o jeito que você usa cada ambiente.' },
    { nome: 'Manutenção', foto: 'manut', texto: 'Disjuntor que cai, tomada que esquenta, luz que pisca. Encontro a causa antes de trocar peça.' },
    { nome: 'Projeto elétrico', foto: 'projeto', texto: 'Levantamento de carga, divisão dos circuitos e lista de material antes de quebrar a primeira parede.' },
    { nome: 'Carregador de carro elétrico', foto: 'carro', texto: 'Circuito dedicado e proteção certa para carregar na garagem sem sobrecarregar a casa.' },
  ],

  trabalhos: [
    { nome: 'Casa das Árvores', foto: 'casa', tipo: 'Residência', servico: 'Instalação e reforma', texto: 'Elétrica completa e iluminação externa. A luz acende por cenas: chegada, jantar e madrugada.', itens: ['Quadro novo com DR e DPS', 'Iluminação de jardim e fachada', 'Circuitos separados por ambiente'] },
    { nome: 'Cozinha Clara', foto: 'cozinha', tipo: 'Residência', servico: 'Iluminação', texto: 'Três pendentes sobre a ilha, fita de LED na bancada e tomadas onde a cozinha realmente precisa.', itens: ['Pendentes centralizados na ilha', 'LED sob os armários', 'Circuito dedicado para forno e cooktop'] },
    { nome: 'Restaurante Âmbar', foto: 'restaurante', tipo: 'Comércio', servico: 'Iluminação', texto: 'Luz baixa e quente no salão, forte e branca na cozinha. Tudo feito com a casa fechada, sem perder serviço.', itens: ['Dimerização por setor', 'Pendentes sobre as mesas', 'Quadro separado para a cozinha'] },
    { nome: 'Escritório Vidro', foto: 'escritorio', tipo: 'Comércio', servico: 'Instalação e reforma', texto: 'Infraestrutura aparente e alinhada, pronta para mudar as mesas de lugar sem quebrar parede.', itens: ['Eletrodutos aparentes', 'Pontos de rede e energia', 'Iluminação de corredor'] },
    { nome: 'Estar Integrado', foto: 'estar', tipo: 'Residência', servico: 'Iluminação', texto: 'Sala, jantar e varanda no mesmo ambiente, cada um com a sua luz.', itens: ['Três cenas de luz', 'Painel de TV sem fio aparente', 'Tomadas de piso'] },
    { nome: 'Café da Esquina', foto: 'cafe', tipo: 'Comércio', servico: 'Quadro de luz', texto: 'Máquina de café, estufa e freezer ligados juntos sem derrubar o disjuntor.', itens: ['Aumento de carga', 'Circuito dedicado por máquina', 'Quadro identificado'] },
    { nome: 'Banho Grafite', foto: 'banheiro', tipo: 'Residência', servico: 'Instalação e reforma', texto: 'Chuveiro, espelho e aquecimento em um banheiro só, com a proteção que área molhada pede.', itens: ['Proteção com DR', 'Circuito próprio do chuveiro', 'Luz de espelho'] },
  ],

  perguntas: [
    ['Quanto custa um eletricista?', 'Depende do serviço, do material e do estado da instalação. Me conte o que você precisa pelo orçamento aqui embaixo. Você recebe o valor antes de qualquer trabalho começar.'],
    ['Meu disjuntor fica caindo. O que pode ser?', 'Quase sempre é aparelho demais no mesmo circuito, mau contato ou curto. Se ele cair logo depois de religar, deixe desligado e chame um eletricista. Colocar um disjuntor maior sem olhar a fiação pode causar incêndio.'],
    ['Para que servem o DR e o DPS?', 'O DR desliga a energia quando a corrente foge do caminho, como em um choque. O DPS protege os aparelhos dos picos de tensão, como os causados por raios. Um não substitui o outro.'],
    ['Quando vale trocar a fiação?', 'Quando os fios esquentam, o isolamento está ressecado, a casa ainda usa fusível ou você colocou ar-condicionado e chuveiro mais forte sem mexer na elétrica.'],
  ],
};
