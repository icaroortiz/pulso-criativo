# Direção de movimento e interação

## Comece com a mudança que o público precisa ver

Descreva o antes, o gesto e a consequência em uma frase concreta. Exemplo fictício da Velo, “Escolho o parque no mapa, descubro meu percurso e já saio pedalando”. Um espectador deve conseguir reconstruir a ação sem ouvir a narração.

Planeje três imagens antes de animar. A primeira tem que funcionar como cartaz. A segunda mostra a prova no maior tamanho útil. A terceira resolve a ideia e deixa a assinatura respirar. Se duas imagens servirem ao mesmo propósito, troque o enquadramento ou elimine uma.

## Caminhos de direção

- **Tutorial de produto.** Comece pelo resultado em uso. Use tipografia cinética e um detalhe da marca como entrada. Mostre um só aparelho quando ele contextualiza a ação. Aproxime a interface no momento exato do toque, mantenha o alvo visível, mostre a mudança e afaste para devolver contexto. Reserve a assinatura para o desfecho.
- **Objeto ou experiência.** Use o comportamento do material como transição. Um fio de café desenha o círculo do filtro e resolve na borda da xícara. Luz, profundidade e ritmo vêm do objeto. Um aparelho só entra se o produto o exigir.
- **História tipográfica.** Faça a palavra executar o verbo. Um título pode encolher para caber numa etiqueta, revelar o produto por uma contraforma ou atravessar uma máscara. Preserve a ordem de leitura e dê tempo de repouso. Evite soletrar o roteiro inteiro.
- **Comparação.** Congele a câmera, fixe o ponto relevante e transforme uma variável. Se as condições mudarem, indique o que mudou. Use dados confirmados ou uma simulação declarada.

## Exemplo de decupagem

O Reel fictício da pasta `assets/produto` dura 12 s a 30 fps. Tome os tempos como referência criativa. Para outro projeto escolha os cortes pela ação.

| Intervalo | Ação e enquadramento | O que fica no olhar |
|---|---|---|
| 0–2,3 s | Um ciclista cruza a cidade. Faixas do asfalto e letras têm velocidades diferentes. | O uso e a marca já aparecem. |
| 2,3–4,4 s | Uma forma cobre o corte e revela o aparelho. Aponte o destino. | O marco no mapa, longe da mão. |
| 4,4–6,85 s | O traço percorre a rota. Suba a câmera até o comando principal. | A escolha produz uma rota. |
| 6,85–9,7 s | Amplie o próprio mapa na direção da viagem. | A navegação começou. |
| 9,7–12 s | A forma retorna e a bicicleta reaparece. | Uma pergunta encerra a história. |

Em outro filme, registre por plano o intervalo, texto exato, ponto de atenção, pose inicial e final, movimento da câmera, origem do ativo, som e motivo do corte. Nomeie o que é demonstração real ou ilustração. Trave o roteiro antes de ajustar microanimações.

## Engenharia de movimento

1. Trabalhe em segundos e converta em quadros pelo fps final. No motor, `draw(ctx,p,t,media)` recebe o segundo do quadro. Progrida de 0 a 1 com limites explícitos. Pré-carregue fontes e imagens. Qualquer instante precisa ser desenhado corretamente quando acessado fora de ordem.
2. Defina poses claras e só depois refine os intervalos. Em 30 fps, ensaie resposta de toque em 2 a 4 quadros, encaixe em 6 a 10, passagem maior em 12 a 20. Adapte pelo peso e pela distância. Não prolongue a espera de uma tela para preencher música.
3. Para chegar rápido e assentar, use desaceleração. Para atravessar dois estados use velocidade contínua. Reserve mola para objetos elásticos ou confirmação. Teste uma antecipação curta em direção oposta, uma ultrapassagem pequena e retorno. Se prejudicar o texto, retire.
4. Anime objetos relacionados com atraso curto e propósito. Primeiro a ação, depois a resposta. Se o título e a câmera disputam atenção, estabilize um dos dois. Evite aplicar o mesmo zoom, oscilação ou fade a todas as cenas.
5. Mantenha as referências espaciais. Um botão deve se mover com a tela e uma sombra com o plano de apoio. Escolha um eixo para a câmera. Objetos próximos atravessam o campo mais rápido que o fundo. Revise o momento em que a troca fica inteiramente coberta.
6. Para aparelho 3D de verdade, use geometria com espessura, recorte de tela, raio, luz e reflexo coerentes num motor 3D. Faça o mapeamento da captura na superfície e projete o toque pelo mesmo sistema. Preserve a perspectiva e a leitura. Se a composição for 2D, indique que é ilustração. Não deforme uma foto plana para simular rotação volumétrica.
7. Em personagens, teste contato, peso e articulação. Num ciclista o pedal determina o pé, o joelho acompanha a perna, a mão continua no guidão e a roda acompanha a direção do chão. Para animação de percurso, use comprimento de arco para controlar a velocidade, evitando saltos em segmentos curtos.

Funções mínimas para um gesto que entra e pousa. Use apenas quando combinarem com o material.

```js
const unit = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
const mix = (a, b, u) => a + (b - a) * u
const settle = u => 1 - (1 - u) ** 3
const ease = u => u * u * (3 - 2 * u)
const y = mix(96, 0, settle(unit(t, 0.1, 0.45)))
```

Mantenha `b > a`. Use um gerador com semente para textura. Progressão por tempo de relógio ou posição acumulada quebra a busca temporal. Não dependa de animações que continuem a correr enquanto a prévia está pausada.

## Texto e recorte

Para um Reel, comece em 1080 × 1920 quando o canal não impuser outro formato. Teste a legenda no rodapé e os controles laterais do destino. Defina `safe` com base no recorte observado. Objetos decorativos podem sair da margem. O controle, a ação, as palavras e os números importantes ficam dentro. Reenquadre para 4:5 ou paisagem redesenhando a hierarquia.

Ancore a linha de base das letras. Use `measureText` e quebras intencionais. Não comprima glifos até caber. Confira acentos e palavras mais longas de cada idioma. Inspecione alguns quadros antes e depois das trocas de texto. A sobreposição de frases em movimento prejudica a leitura mesmo quando o quadro principal está correto. Evite flashes, pulsos contínuos e cortes de alto contraste repetidos.

## Duas formas de assistir

- **Linear.** A ação acontece sozinha e a resposta fica clara sem clique. O MP4 contém só o filme. Não grave cursor de edição, bordas da prévia ou alvos de revisão.
- **Interativa.** No HTML, ofereça capítulos com verbos, controle de quadro, pausa e revisão de margens. Para uma ação demonstrável use `hotspots` em [motor](motor.md). Estacione o alvo na posição da pausa. O botão deve avançar para a consequência certa. Mantenha áreas clicáveis distintas, com folga de toque. Teste sem mouse. O exemplo permite escolher o parque e começar a pedalar.
- **Decisões reais.** Se o pedido exigir caminhos alternativos, filtros ou dados que mudem com a escolha, implemente estados explícitos em uma experiência web separada. O motor só oferece saltos temporais. Não represente a navegação ilustrada como integração real. Forneça uma opção estática quando a interação ou o movimento não forem acessíveis.

Assista à prévia fria, toque em cada ação, volte aos capítulos fora de ordem e reveja o último segundo. Repita com efeitos desligados. Corrija a montagem antes de tentar esconder uma ação pouco clara com narração.
