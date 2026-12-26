# Motor local

O agente escreve uma composição em Canvas 2D e um projeto em JSON. O motor valida entradas, monta um player HTML autocontido e pode renderizar arquivos. Não busca recursos, não precisa de uma API de geração e não desenha automaticamente uma nova direção só com a troca de paleta. Para filmagem, 3D real, mistura de clipes ou composições complexas, use o editor apropriado e aplique a mesma revisão.

## Preparação

- Use Node.js 20 ou posterior. `init`, `check` e `preview` usam só módulos internos. O navegador precisa oferecer Canvas 2D com `reset()` e suporte às fontes escolhidas.
- `render` requer o módulo `playwright` resolvível a partir da pasta de trabalho ou da skill, e Chromium. Prefira uma instalação já existente. A variável opcional `PULSO_CHROME` aponta ao executável local de Chrome ou Chromium. Para vídeo inclua `ffmpeg` e `ffprobe` no PATH, com H.264 via libx264 e AAC.
- Se faltarem dependências, explique e use uma pasta de ferramentas separada quando autorizado. Exemplo a partir de uma pasta vazia e confiável, com acesso à internet para instalar, em um sistema compatível com o Playwright.

```sh
npm init -y
npm install --save-dev --save-exact playwright
npx playwright install chromium
```

Execute o render nessa pasta, apontando aos caminhos absolutos da skill e do projeto. Guarde o arquivo de lock para reproduzir o ambiente. Confira a disponibilidade da versão no registro antes de instalar. Se só a prévia for viável, entregue o HTML, as fontes, a legenda e a etapa de render pendente. Não altere o package.json do cliente por conveniência.

## Comandos

Para `modelos`, `recomendar`, `galeria`, `init` com identidade do projeto e `guardar`, veja a [biblioteca de modelos](modelos.md). As saídas usam o mesmo contrato de cena abaixo.

Em uma pasta de trabalho nova, defina PULSO com o caminho do script instalado. Os exemplos usam shell POSIX e a pasta padrão do Codex. Escolha destinos novos, fora da pasta da cena. `init` copia um exemplo para estudar ou adaptar. Também pode criar diretamente os dois arquivos do contrato.

```sh
PULSO="$HOME/.codex/skills/pulso-criativo/scripts/pulso.cjs"
node "$PULSO" init produto cena-demo
node "$PULSO" check cena-demo
node "$PULSO" preview cena-demo prova-01
node "$PULSO" render cena-demo video-01
node "$PULSO" render cena-demo sem-audio-01 --silent
node "$PULSO" init editorial cena-cafe
node "$PULSO" render cena-cafe sequencia-01
node "$PULSO" render cena-cafe cartaz-01 --post
```

Use `check` antes de exibir um projeto externo. Ele só valida a estrutura. **Revise manualmente o JavaScript e os recursos.** A prévia e o render executam a cena no navegador. Não use scripts não confiáveis. A política de conteúdo limita rede e fontes externas, sem ser uma caixa de segurança. O HTML incorpora todos os ativos e textos referenciados, inclusive os que não aparecem naquele quadro. Prepare uma pasta sanitizada sem dados pessoais, EXIF privado ou arquivos sem direito de redistribuição.

## Contrato mínimo para um post

`projeto.json`

```json
{
  "id": "cartaz",
  "format": "post",
  "width": 1080,
  "height": 1350,
  "title": "Oficina de domingo",
  "brand": {"name": "Barro", "colors": ["#401721", "#F6D8A8"]},
  "safe": [64, 64, 64, 64],
  "caption": "O que tu faria com um punhado de argila?",
  "content": {"word": "Mãos à obra"}
}
```

`cena.js`

```js
function draw(ctx, p, t, media) {
  const [ink, paper] = p.brand.colors
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, p.width, p.height)
  ctx.fillStyle = ink
  ctx.beginPath()
  ctx.arc(540, 555, 350, 0, Math.PI)
  ctx.fill()
  ctx.font = 'bold 110px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText(p.content.word, 540, 1110)
}
```

É um contrato mínimo. Para uma entrega, redesenhe o objeto, as relações de escala e a tipografia com base na marca. O motor não quebra linhas nem posiciona imagens sozinho.

## Entradas

- `id` começa com letra ASCII, até 63 caracteres de letras, dígitos, _ e -. `title` e `caption` são textos. `brand.name`, `brand.colors` com no mínimo duas cores #RRGGBB, mais chaves editoriais livres. `width` e `height` pares entre 320 e 4096, máximo de 8.847.360 pixels. `safe` opcional, em pixels por cima, direita, baixo e esquerda. Margens são guias de prova. Nunca aparecem no PNG ou MP4.
- `format` pode ser `post`, `carousel`, `motion` ou `reel`. Em post o tempo `t` é 0. Em carrossel `t` é o índice a partir de 0. Use `slides` com 2 a 20 objetos que incluam `label`. Se previsto em cena.js, `--post` muda format, title e caption usando `post.label` e `post.caption`. `draw` decide como pintar.
- Em vídeos `t` é o segundo exato do quadro, em [0, duration). `fps` aceita 24, 25, 30, 50 ou 60. `duration` entre 1 e 120 segundos, com número inteiro de quadros. `cover` indica um segundo válido. `chapters` começa em zero e cresce, com objetos como `{"at":0,"label":"Abertura"}`. Mantenha capítulos distintos na resolução do fps.
- Para interagir, use `hotspots` opcionais. Exemplo `{"from":2.2,"to":3.1,"x":0.25,"y":0.5,"w":0.4,"h":0.12,"seek":3.2,"label":"Confirmar"}`. Retângulo em frações da largura e altura com origem no canto superior esquerdo. Ordene até 32 alvos pelo início, cobrindo ao menos um quadro cada um. Reserve pelo menos um quadro de reprodução após o salto. Interagir pausa na primeira ação e nas próximas que a reprodução alcançar. O toque salta para o instante indicado e reproduz. Faça o controle permanecer parado durante o toque. Verifique em celular. A interação vale apenas para a prévia.
- Para conservar licenças na cópia editável, liste até 16 arquivos em `"licenses": ["Familia-LICENSE.txt"]`. Arquivos locais de até 128 KiB cada.
- Opcionais `sfx` e `sampleFiles` para efeitos do produto conforme [áudio](audio.md), `media` como `{"tela":"busca.png"}` e `fonts` como `{"Marca":"titulo.woff2"}`. Arquivos regulares, sem links ou subpastas, na mesma pasta do JSON, nomes simples sem espaços, extensão minúscula. PNG/JPEG/WebP até 16 MiB por imagem e 25 megapixels. WOFF2 até 4 MiB. Projeto de até 32 MiB incluindo JSON de até 512 KiB e JS de até 768 KiB. As imagens carregam antes do desenho. Use `ctx.drawImage(media.tela, x, y, largura, altura)` respeitando a proporção e `ctx.font = '96px Marca, sans-serif'`. Registre cada peso de arquivo sob uma família distinta. Use fallback e valide novamente em outra plataforma.
- Escreva uma função global síncrona `draw(ctx,p,t,media)`. Não importe scripts nem dependa de data, rede, timers, coordenadas da tela ou quadro anterior. Use funções locais e sementes fixas. O primeiro quadro é recalculado após o último. Verifique também os cortes intermediários.

## Saída

`index.html` abre localmente, inclusive com rede desligada. `legenda.txt`, `editavel/` e `relatorio.json` com SHA-256 acompanham a peça. `render` acrescenta `prova.jpg`, PNGs numerados ou `video.mp4` H.264 e `capa.png`. Havendo efeitos, também `efeitos.wav` e `video-sem-som.mp4`. O modo `--silent` remove todos os efeitos, inclusive na prévia. Guarde o projeto original para retomar a versão com som. A prévia não incorpora a licença para distribuir as fontes do cliente.

Consulte [qualidade](qualidade.md) para conferir a saída. A ausência de erro do CLI por si só não atesta legibilidade nem segurança de um material para publicação.
