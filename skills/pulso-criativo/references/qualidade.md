# Revisão antes de entregar

Faça duas passagens. Primeiro veja a peça a velocidade normal, com som desligado, no tamanho em que vai circular. Depois investigue nos arquivos finais o que pode ter passado despercebido. Teste uma cópia da exportação, sem editar originais ou sobrescrever a versão aprovada.

## Primeira passagem

1. Depois do primeiro segundo ou da miniatura, diga em voz alta o que está acontecendo. Se só conseguiu reconhecer a categoria genérica do produto, aproxime a ação, tire um elemento ou antecipe a consequência.
2. Pause nos momentos mais densos. Título, gesto e desfecho precisam ser reconhecidos em ordem. Dê tempo para ler uma vez sem conhecer o roteiro. Verifique a menor legenda e o quadro em que a cor atrás dela muda. Não dependa só de cor para explicar o resultado.
3. Oculte mentalmente o logo. Compare com uma referência autorizada da marca. Cite pelo menos dois sinais observáveis em comum além da cor. Se o exemplo da ferramenta ainda domina a direção, volte ao desenho.
4. Confirme nomes, idioma, acentuação, números, unidade, data, endereço e destino da ação. Compare qualquer captura com o fluxo atual. Quando o produto for ilustrativo, explicite na legenda e na entrega. Se a peça depende de um dado que ninguém confirmou, remova o dado ou retenha a peça.

## Segunda passagem

| Entrega | Inspeção | Interrompa a entrega se |
|---|---|---|
| Vídeo | Veja capa, quadro zero, cortes, ápice, último quadro e a volta do loop. Assista ao arquivo codificado inteiro. | Houver preto inesperado, congelamento, corte de frase, deformação ou colisão de palavras durante uma troca. |
| Som | Veja o vídeo com som, confira os transientes e a cauda, ouça a faixa separada. Compare o número de faixas com o pedido. | Houver música ou voz indevida, estalo, saturação, áudio faltante ou dessincronização. |
| Imagens | Abra cada original em ordem. Verifique dimensões, recortes, direção de leitura, margens, duplicatas e texto alternativo. | Uma lâmina se repetir, a ordem mudar ou um trecho essencial ficar cortado. |
| Prévia | Abra o HTML exportado em 390 × 844 e desktop. Teste toque, teclado, arrasto, reinício, rótulos, busca temporal, guia de margens e legenda. | Algum alvo ficar inacessível, a arte depender da rede ou a prévia divergir do arquivo final. |
| Editável | Reabra a pasta de fonte em caminho novo. Verifique se cada imagem e fonte pode ser compartilhada. | Houver caminhos privados, licenças ausentes, originais sensíveis, dados de produção ou arquivos de outro cliente. |

Inspecione também o canal final quando houver uma prévia autorizada. As margens do motor são hipóteses para o projeto. Simule elementos sobrepostos e os recortes reais do destino. Não presuma que uma interface, região segura ou duração recomendada é universal. Verifique a orientação atual do canal quando exigida.

## Quando usar o motor local

- `check` verifica a estrutura sem executar a cena. Não atesta que imagens abrem, que o JavaScript é confiável ou que o resultado é bom. Confira os arquivos antes de abrir.
- `preview` monta o HTML, os editáveis e a legenda. Abra a prévia, teste navegação e compare com a referência. `render` confere a volta ao quadro inicial, gera uma prancha `prova.jpg` e verifica slides idênticos ou vídeo completamente parado. Um plano parado intencional dentro do vídeo é admissível.
- Confira `relatorio.json`. `sampled` indica quadros ou índices a partir de zero. `holdFrames` conta a sequência mais longa de quadros iguais. `sha256` cobre arquivos soltos na raiz antes da criação do relatório. Não cobre a pasta editável. Uma mudança de navegador ou fonte pode mudar pixels.
- Para uma verificação adicional com FFmpeg instalado, dentro da saída use os comandos abaixo. O primeiro mostra as faixas e metadados. O segundo decodifica o vídeo completo. Para `video-sem-som.mp4` repita a consulta de faixas e confirme ausência de áudio.

```sh
ffprobe -v error -show_entries stream=codec_type,codec_name,pix_fmt,width,height,r_frame_rate,nb_frames,duration,sample_rate -of json video.mp4
ffmpeg -v error -xerror -nostdin -i video.mp4 -f null -
```

## Recuperação e aprovação

Registre uma linha por falha com versão, trecho, evidência e ação. Mude uma variável por vez. Refaça o teste afetado e um ponto adjacente. Se a mudança for global, como fonte ou cálculo de tempo, confira todo o lote atingido. Duas tentativas iguais sem progresso pedem outra abordagem. Se o bloqueio for ambiente, preserve a última prova utilizável e diga o que falta.

Inclua na devolutiva os caminhos que abrem a peça, uma frase de direção, o que foi de fato visto ou ouvido e as limitações relevantes. Diferencie aparelho real de simulação, arquivo de prova de master, resultado local de conteúdo publicado. Não marque como aprovado pelo cliente sem a aprovação dele.
