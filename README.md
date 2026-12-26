![Pulso Criativo, skill para Codex. Motion, Reels, posts e carrosséis.](docs/capa.jpg)

**Crie a próxima peça com a identidade do seu projeto.** O Pulso Criativo recomenda uma direção no chat, mostra um exemplo visual e explica o que vai mudar para a sua marca. Use a mesma biblioteca no Codex e no Claude Code. A prévia interativa funciona sem internet.

[**Baixar a skill 1.2.0**](https://github.com/icaroortiz/pulso-criativo/releases/download/v1.2.0/Pulso-Criativo-1.2.0.zip) · [**Abrir a galeria offline (ZIP)**](https://github.com/icaroortiz/pulso-criativo/releases/download/v1.1.0/Pulso-Modelos-1.1.0.zip) · [**Quatro vídeos e arquivos de edição**](https://github.com/icaroortiz/pulso-criativo/releases/download/v1.1.0/Pulso-Reels-1.1.0.zip)

## Quatro maneiras de contar a história

<p align="center">
  <a href="skills/pulso-criativo/assets/modelos/original"><img src="skills/pulso-criativo/assets/modelos/original.jpg" width="23%" alt="Original. Um planeta com anéis sobre um mapa do céu."></a>
  <a href="skills/pulso-criativo/assets/modelos/historias"><img src="skills/pulso-criativo/assets/modelos/historias.jpg" width="23%" alt="Histórias. Um sorvete vira uma torre."></a>
  <a href="skills/pulso-criativo/assets/modelos/nostalgia"><img src="skills/pulso-criativo/assets/modelos/nostalgia.jpg" width="23%" alt="Nostalgia. Um disquete e um arquivo salvo muitas vezes."></a>
  <a href="skills/pulso-criativo/assets/modelos/tutorial"><img src="skills/pulso-criativo/assets/modelos/tutorial.jpg" width="23%" alt="Tutorial. Uma foto no celular vira cartão postal."></a>
</p>

| Modelo | Duração do exemplo | Quando usar |
|---|---|---|
| **Original** | 13 s | Um gesto revela o benefício. O público toca no mapa e descobre o planeta. |
| **Histórias** | 14 s | Um mal-entendido faz a cena virar. Quantas bolas de sorvete eram mesmo? |
| **Nostalgia** | 16 s | Um hábito de outra época ganha uma resposta atual. Quem nunca salvou o arquivo final de novo? |
| **Tutorial** | 20 s | A câmera segue os toques para transformar uma foto em cartão postal. |

Extraia a galeria e abra `Pulso-Modelos/index.html`. Toque na capa e escolha **Interagir** para experimentar. **Usar modelo** prepara um pedido para o assistente escolhido. **Nova referência** ajuda a trazer outro estilo. Os vídeos são lineares, com efeitos sonoros originais. Todos os exemplos são fictícios.

## Comece no seu projeto

No Codex, cole este pedido uma vez.

```text
Use $skill-installer para instalar a skill pulso-criativo de
https://github.com/icaroortiz/pulso-criativo/tree/main/skills/pulso-criativo
no meu perfil. Preserve uma instalação existente.
```

Para instalação manual, extraia o ZIP da skill e copie a pasta `pulso-criativo` inteira para **um** destino do assistente escolhido. Se já usa a versão anterior, preserve uma cópia fora da pasta de skills antes de substituir. Evite duplicar instalações com o mesmo nome. No Windows, `~` representa a pasta do usuário.

| Assistente | No perfil | Só no projeto | Como chamar |
|---|---|---|---|
| [Codex](https://developers.openai.com/codex/skills/) | `~/.agents/skills/` | `.agents/skills/` | `$pulso-criativo` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/` | `.claude/skills/` | `/pulso-criativo` |

Abra uma conversa na pasta da marca. Se necessário, reinicie o assistente. Para comparar antes de produzir, experimente no Claude Code.

```text
/pulso-criativo Quero mostrar como alguém escolhe o primeiro produto.
Qual modelo você recomenda? Mostre um exemplo e o motivo. Só a sugestão.
```

Para ir da escolha à entrega, experimente este pedido no Codex.

```text
Use $pulso-criativo para criar um Reel de 15 segundos sobre o recurso
mais fácil de demonstrar deste produto. Analise a marca e as peças
aprovadas. Mostre a ação com dados fictícios e um close no resultado.
Quero prévia interativa, MP4 só com efeitos, vídeo sem áudio, capa,
legenda e editáveis. Valide no celular. Não publique.
```

Em cliente de texto, o assistente pode mostrar o caminho da capa e descrever a abertura. Se já decidiu o modelo, peça pelo nome. Para uma série, combine quantidades, como “dois no Original e um no Nostalgia”.

## Guarde um estilo da sua marca

A versão 1.2.0 consulta as [referências aprovadas na pasta da marca](skills/pulso-criativo/references/modelos.md#preferências-privadas-por-projeto) antes de sugerir um exemplo da galeria. Você pode apontar um Reel antigo pelo título, usar um post como base para o primeiro quadro e trazer os [efeitos WAV do produto](skills/pulso-criativo/references/audio.md#efeitos-do-produto) para a montagem. Apenas a pasta do projeto guarda essas escolhas.

Para distribuir sua criação, revise também a cópia editável. Ela inclui as mídias utilizadas e as licenças declaradas. A galeria de demonstração continua separada da biblioteca local.

Anexe um vídeo autorizado ou indique um projeto editável. Peça ao agente para identificar os cortes, o gesto de câmera e os sinais visuais que deseja manter. Um pedido possível é o seguinte.

```text
Use a abertura dessa referência, mas troque o cenário e o gesto pelo
ritual da nossa loja. Faça uma prova sem música. Depois que eu aprovar,
guarde o modelo como vitrine neste projeto, mantendo os anteriores.
```

O agente adapta a direção, inclusive o objeto, a narrativa e a interação. O parâmetro `--marca` aplica nome, cores e fonte aos modelos da biblioteca. A [ficha de modelos](skills/pulso-criativo/references/modelos.md) explica o perfil de marca e como usar fontes de outros editores. Um MP4 permite estudar o movimento. Para recuperar as camadas originais é necessário o projeto editável.

Para testar o catálogo, use Node.js 20 ou posterior na raiz de uma cópia do repositório.

```sh
PULSO="skills/pulso-criativo/scripts/pulso.cjs"
node "$PULSO" modelos
node "$PULSO" recomendar "uma lembrança de infância"
node "$PULSO" galeria prova-galeria
node "$PULSO" init nostalgia minha-cena --marca examples/margem/marca.json
node "$PULSO" preview minha-cena prova-margem
```

O exemplo acima aplica um perfil fictício para testar a paleta e a fonte. Após adaptar e conferir a cena, `guardar vitrine minha-cena` registra `vitrine@1` em `.pulso-criativo/modelos/` no diretório atual. Use `init vitrine@1 nova-cena` para reabrir a primeira versão e `guardar vitrine@2 nova-cena` para conservar uma variação. A galeria distribuível inclui só os quatro exemplos públicos. A pasta de modelos locais é independente da instalação. Mantenha os arquivos de clientes fora de pastas compartilhadas.

## Outras direções de arte

[Demonstrações de Velo, Coarê e Folhário](https://github.com/icaroortiz/pulso-criativo/releases/download/v1.0.0/Pulso-Demos-1.0.0.zip) · [Reel Velo em MP4](https://github.com/icaroortiz/pulso-criativo/releases/download/v1.0.0/Velo.mp4)

<p align="center">
  <a href="skills/pulso-criativo/assets/produto"><img src="docs/velo.gif" width="25%" alt="Velo. Ciclista cruza a cidade, um toque traça a rota e o mapa ocupa a tela."></a>
  <a href="skills/pulso-criativo/assets/editorial"><img src="docs/coare.jpg" width="35.6%" alt="Coarê. Uma xícara corre com uma flor sob o título Sem pressa, por favor."></a>
  <a href="examples/folhario"><img src="docs/folhario.jpg" width="35.6%" alt="Folhário. Uma costela-de-adão ilustrada convida para a feira de mudas."></a>
</p>

**[Velo](skills/pulso-criativo/assets/produto)** passa de uma bicicleta em movimento para um mapa ilustrado em 12 segundos. Descompacte as demos, abra `Pulso-Demos/index.html` e escolha **Velo → Interagir**. Escolha o parque e toque em **Pedalar**. O filme espera por você nas duas ações. O MP4 mostra o percurso linear.

**[Coarê](skills/pulso-criativo/assets/editorial)** usa ilustração, textura de impressão e lettering com clima de cafeteria. O post tem uma piada visual. O carrossel ensina uma receita em cinco passos. Abra `Coare-Carrossel/index.html` e deslize as páginas.

![Cinco lâminas da Coarê, do filtro ao ajuste da moagem.](docs/carrossel.jpg)

**[Folhário](examples/folhario)** nasceu de um pequeno [tema em CSS](examples/folhario/tema.css) e um convite para uma feira. O leitor recupera indícios de cor, função e tipografia. O agente decide como transformar essas escolhas em desenho, voz e composição.

## O que pedir

| Entrega | Pedido para usar depois de `$pulso-criativo` |
|---|---|
| [Motion](skills/pulso-criativo/references/motion.md) | Anime o gesto mais característico da marca. Comece já em movimento e faça o último plano voltar ao primeiro. |
| [Carrossel](skills/pulso-criativo/references/editorial.md) | Transforme esta dúvida de cliente em cinco lâminas. Mostre uma ação por vez. Entregue os PNGs numerados, uma legenda e textos alternativos. |
| [Post](skills/pulso-criativo/references/marca.md) | Crie um cartaz 4:5 para este evento. Use as artes aprovadas como referência, confira a data e teste o título em miniatura. |
| [Lote](skills/pulso-criativo/references/campanha.md) | Compare o acervo autorizado e produza três Reels, dois posts e um carrossel. Evite repetir a abertura. Organize variantes e registre o que foi revisado. |
| [Edição](skills/pulso-criativo/references/audio.md) | Preserve a sequência aprovada. Reserve os trechos da minha fala e entregue vídeo limpo, efeitos em WAV e roteiro por tempo para edição no CapCut. |

## Experimente o motor

Na raiz de uma cópia do repositório, com Node.js 20 ou mais recente, os comandos a seguir funcionam sem instalar pacotes. Abra `prova-01/index.html` depois da última etapa.

```sh
node skills/pulso-criativo/scripts/marca.cjs examples/folhario/tema.css
node skills/pulso-criativo/scripts/pulso.cjs init produto minha-rota
node skills/pulso-criativo/scripts/pulso.cjs check minha-rota
node skills/pulso-criativo/scripts/pulso.cjs preview minha-rota prova-01
```

A direção de arte é trabalho do agente. O comando `init` copia uma amostra. Em projetos novos, o agente compõe o desenho em `cena.js` e deixa conteúdo, recursos e tempos em `projeto.json`. O motor transforma essa composição em arquivos. Use sempre uma pasta de saída nova.

Para gerar os originais instale Playwright e Chromium em uma pasta de ferramentas confiável. Vídeos exigem ainda FFmpeg e FFprobe no PATH. Consulte o [contrato completo, limites e configuração](skills/pulso-criativo/references/motor.md).

```sh
node skills/pulso-criativo/scripts/pulso.cjs render minha-rota filme-01
node skills/pulso-criativo/scripts/pulso.cjs render skills/pulso-criativo/assets/editorial carrossel-01
node skills/pulso-criativo/scripts/pulso.cjs render skills/pulso-criativo/assets/editorial post-01 --post
```

O player é um HTML autocontido. O motor desenha em Canvas 2D, aceita PNG, JPEG, WebP e fontes WOFF2, usa efeitos WAV locais e sintetiza sete tipos de efeitos curtos. Consulte a [biblioteca privada da marca](skills/pulso-criativo/references/modelos.md) e o [guia de áudio](skills/pulso-criativo/references/audio.md). Para filmagens, locução, trilha externa e 3D volumétrico, o agente usa o fluxo de edição disponível no projeto. A skill não requer API paga e não publica em redes sociais por conta própria.

## Confira antes de compartilhar

**Revise qualquer `cena.js` de terceiros antes de abrir a prévia ou renderizar.** A cena executa JavaScript no navegador. O HTML incorpora textos, imagens e fontes, inclusive recursos fora do quadro. Use apenas ativos autorizados e remova dados privados antes da entrega. O comando `check` verifica a estrutura do projeto e não avalia a confiança do código.

A [revisão visual](skills/pulso-criativo/references/qualidade.md) complementa os [testes reproduzíveis](tests/README.md). As demos incluem fontes editáveis e relatórios de renderização. O repositório não inclui fontes tipográficas comerciais nem material de clientes.

## Referências e licença

Dois projetos inspiraram decisões de produção. O [HyperFrames](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/SKILL.md) inspirou a revisão visual de momentos específicos antes da entrega. A [documentação de interação do Remotion](https://github.com/remotion-dev/skills/blob/main/skills/remotion-best-practices/remotion-interactivity/REFERENCE.md) inspirou a organização dos movimentos em parâmetros editáveis por quadro. O motor do Pulso tem implementação própria e funciona sem esses pacotes.

[Licença MIT](LICENSE) para o código, a documentação e os exemplos originais deste repositório. Os materiais de cada projeto mantêm suas próprias condições de uso.
