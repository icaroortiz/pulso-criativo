# Som, silêncio e edição

Defina o que pode existir em cada versão antes de montar. Em vídeo de interface, deixe o gesto legível com o celular mudo. O texto para publicar junto da peça é diferente de uma legenda de fala sincronizada.

| Pedido | Entregar |
|---|---|
| Sem som | MP4 sem faixa de áudio e prévia silenciosa. Use `--silent` no motor. |
| Só efeitos ou vou escolher a música depois | MP4 com efeitos, vídeo limpo e efeitos separados desde o tempo zero. Não inclua trilha, voz, vinheta musical ou loop escondido. |
| Duas versões | Mantenha exatamente a mesma montagem. Diferencie claramente a mistura completa, a versão só de efeitos e a base sem áudio. Verifique as três. |
| Vou aparecer ou narrar | Reserve os intervalos, entregue roteiro por tempo, base limpa e efeitos. Indique entradas e saídas para substituir no editor. |
| Locução final autorizada | Confira idioma, pronúncia de marca, ritmo e pausa de respiração. Crie legendas sincronizadas com a gravação final, revise as quebras e entregue SRT quando pertinente. |

Quando a direção estiver aberta, use efeitos discretos nos pontos de contato de um produto se fizerem sentido. Um cartaz em movimento pode ser silencioso. Não adicione música ou locução por hábito. Se o pedido as incluir, use o fluxo musical autorizado e as ferramentas apropriadas. Trabalhe com originais autorizados, respeite os direitos e registre a origem das faixas. Não reconstrua trilhas conhecidas. Peça autorização antes de gastar créditos, enviar material privado ou usar a voz de alguém. Não use material de terceiros como se fosse licenciado.

## Desenho de som

1. Faça uma lista de acontecimentos visuais. Escolha os essenciais. Atribua uma família curta de sons ao material e à força de cada ação. Resistência e massa pedem ataque diferente de um controle leve.
2. Posicione a crista do efeito onde o movimento toca, encaixa ou muda de estado. Um deslocamento começa antes do corte para chegar com ele. Deixe espaço seco ao redor do evento mais importante.
3. Reduza o ganho de acentos repetidos. Teste em mono e no tamanho de reprodução real disponível. Dê prioridade à inteligibilidade da fala. Abaixe a música durante as frases, retorne entre trechos e evite picos ou cortes secos. Preserve silêncio intencional.
4. Reproduza o arquivo codificado. Se só for possível verificar níveis e faixas, declare que a escuta humana ainda falta. Não ajuste o volume geral do computador para validar.

## Efeitos do motor

Em `projeto.json` use até 400 eventos curtos em `sfx`. `at` é o início em segundos, com pelo menos 15 ms antes do fim. `gain` é obrigatório, maior que zero e até 1. Reserve espaço para o envelope completo sempre que possível. A síntese produz WAV PCM mono de 16 bits a 48 kHz e nunca busca amostras.

```json
"sfx": [
  {"at": 0.33, "type": "click", "gain": 0.56},
  {"at": 0.62, "type": "swipe", "gain": 0.31},
  {"at": 0.81, "type": "pop", "gain": 0.42}
]
```

| Tipo | Duração aproximada | Uso |
|---|---|---|
| `click` | 52 ms | Pressão de controle |
| `tick` | 50 ms | Precisão, seleção, passo discreto |
| `pop` | 145 ms | Resposta pequena |
| `drop` | 180 ms | Objeto pousando |
| `swipe` | 340 ms | Arrasto ou passagem |
| `impact` | 265 ms | Encaixe pesado, pontuação de corte |
| `sparkle` | 210 ms | Um detalhe concluído |

## Efeitos do produto

Confirme no aplicativo qual acontecimento dispara cada som. Use os WAVs do acervo autorizado. Confira o ataque audível, incluindo silêncio inicial. Um som com ataque em 120 ms pode começar em 1,88 s para acompanhar um toque em 2 s. Evite duplicar avisos já presentes na captura ou tocar uma notificação sem o evento correspondente.

```json
{
  "sampleFiles": {"recebida":"mensagem.wav"},
  "sfx": [
    {"type":"sample","sample":"recebida","at":1.88,"gain":0.8},
    {"type":"click","at":3.02,"gain":0.32}
  ]
}
```

Use WAV PCM de 16 bits, mono ou estéreo a 44,1 ou 48 kHz, até 8 MiB cada, na mesma pasta do projeto. Nomes simples e extensão `.wav`. O conjunto com imagens, fontes e código cabe em 32 MiB. Cada amostra declarada deve ter uso. O motor mistura em mono a 48 kHz e inclui os arquivos usados no editável. Confira o WAV, a prévia e o MP4. O modo `--silent` retira as referências e as amostras da cópia.

O controle de voz e trilha continua na edição. Para fala, gravações originais ou trilha, leve as faixas ao editor do projeto. Para revisar um corte com outra mistura, produza uma prévia correspondente ou sinalize qual faixa está ausente.

## CapCut e outros editores

- Abra uma sequência com a dimensão e o fps do master. Coloque `video-sem-som.mp4` e `efeitos.wav` no mesmo zero, separados. Se optar pelo MP4 com efeitos embutidos, não sobreponha o WAV.
- Adicione voz e trilha em pistas independentes e revise as entradas pelo gesto. Para substituir uma fala, preserve as pausas de leitura e recalcule os pontos de corte. Guarde as pistas consolidadas desde o zero.
- Para editar textos ou gráficos na composição do motor, altere o JSON e a cena e renderize outra versão. O vídeo é achatado. Não prometa um projeto nativo do CapCut nem camadas de texto importáveis sem ter produzido e aberto esse arquivo.
