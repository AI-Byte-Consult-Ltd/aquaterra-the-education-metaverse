import type { TourStrings } from "./strings";

export const pt: TourStrings = {
  label: "Tour",
  stepOf: (i, n) => `${i} de ${n}`,
  next: "Próximo",
  back: "Voltar",
  skip: "Pular o tour",
  done: "Começar a explorar",
  close: "Fechar o tour",
  steps: {
    drop: {
      title: "Esta gota brilhante é você",
      body: "Você está no seu distrito de residência. Aonde você for, a gota vai junto. Toque na etiqueta embaixo à esquerda quando quiser se encontrar.",
      action: "Mostrar",
    },
    plot: {
      title: "Cada pedaço de terra é um lote",
      body: "A terra e a água são divididas em lotes, cada um com seu endereço. Toque em qualquer lote para ver tamanho, clima, vista e preço. Busque um endereço no topo.",
    },
    buy: {
      title: "Compre terreno com Tide",
      body: (balance) => `${balance ? `Você tem ${balance} TIDE. ` : ""}Você pode comprar um lote livre no distrito onde está: toque nele e depois em Comprar. Seu terreno rende Tide todo dia; colete na carteira.`,
      action: "Abrir a carteira",
    },
    build: {
      title: "Construa no seu lote",
      body: "Toque em um lote seu e em Abrir lote. Comece com a fundação e cresça para 10, 30 e 60 andares. Uma taxa de licença vai para o tesouro; prédios mais altos rendem mais.",
    },
    travel: {
      title: "Viaje pelo mundo",
      body: "Para comprar terreno em outro lugar, viaje até lá. Toque em uma estação, porto ou aeroporto e escolha carro, trem, balsa ou avião. As passagens são pagas em Tide, e um imposto de viagem vai para o tesouro.",
    },
    goal: {
      title: "Sua meta: chegar a Terra Incognita",
      body: "Bem a oeste, além do estreito, há uma terra inexplorada sob a névoa. Passe de Colono a Construtor: compre terreno, construa e ajude a cidade inteira a erguer a ponte. Os primeiros exploradores darão nome às suas costas.",
      action: "Ver a ponte",
    },
  },
};
