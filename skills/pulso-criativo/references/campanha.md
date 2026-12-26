# Séries e reaproveitamento

## Mapear antes de repetir

1. Considere apenas o acervo permitido do projeto. Use títulos, legendas, capas, arquivos ou referências passadas pelo usuário. Se a biblioteca não estiver disponível, registre a limitação. Não suponha ineditismo.
2. Separe assunto, intenção, prova, formato, recurso visual e ação. Duas exportações com áudio diferente contam como variantes da mesma criação. Dois ganchos sobre o mesmo assunto podem ser peças distintas quando a prova ou a leitura muda.
3. Dê a cada peça um identificador estável, uma pasta própria e uma revisão. Preserve a ordem explicitamente aprovada de fotos e cenas. Não substitua criativos existentes nem altere datas ou cadastros por conta própria.
4. Marque lacunas. Um tema que já virou tutorial pode render uma pergunta visual, uma decisão comparativa ou um caso de uso. Evite repetir os mesmos três planos com palavras trocadas.

## Exemplo de pauta para uma cafeteria fictícia

| ID | Pergunta do público | Formato e prova | Direção |
|---|---|---|---|
| coar-01 | Dá para repetir o café que ficou bom ontem? | Carrossel com proporções e ordem de preparo | Um traço vermelho acompanha o caminho da água. |
| coar-02 | Como eu sei quando parar de despejar? | Reel com o visor de uma balança durante o preparo | O número aumenta no ritmo do fluxo e assenta no alvo. |
| coar-03 | Pra quem eu faria uma pausa agora? | Post para compartilhar | A xícara atravessa o cartaz levando uma flor. |

Para uma série maior alterne pergunta, tutorial, demonstração, bastidores e comparação quando fizer sentido. Varie o desenho da abertura. Defina o que permanece reconhecível, como uma família de ilustração, um gesto sonoro ou a voz. Varie também o esforço de leitura. Cada peça precisa terminar com uma ideia útil.

## Produção em lote sem perder o estado

Mantenha um arquivo de acompanhamento dentro da pasta nova do lote. Para lotes pequenos uma tabela basta. Exemplo de registro em JSON.

```json
{
  "id":"coar-01","revisao":2,"formato":"carousel",
  "ideia":"Repetir o preparo","prova":"proporção e sequência",
  "fonte":"receita aprovada","idioma":"pt-BR",
  "estado":"em-revisao","pasta":"coar-01/v02",
  "saidas":["01.png","02.png","03.png","04.png","05.png","legenda.txt"],
  "variantes":[],"pendencias":["validar a legibilidade da escala"]
}
```

- Faça um piloto de cada família visual. Confira a menor tela de leitura e corrija o sistema antes de multiplicar. A aprovação visual interna não substitui uma aprovação do cliente quando pedida.
- Avance de planejado para em revisão, depois conferido ou bloqueado. Registre causa e próxima ação. Interrompa apenas as peças que compartilham o bloqueio. Ao retomar, confira os arquivos e continue da primeira lacuna. Não repita peças conferidas com entradas iguais.
- Se mudar a fonte, o idioma ou a animação compartilhada, invalide as revisões dependentes. Se só trocar uma legenda, confira a legenda, a correspondência com a peça e os arquivos que a incorporam. Preserve a versão anterior.
- Localização pede revisão de vocabulário, escala, unidades, sentido de leitura, cortes de texto, pronúncia e duração. Não publique traduções de preços ou ofertas locais sem checar o destino.
- Compare miniaturas, primeiros segundos, legendas e hashes. Hash igual identifica cópia exata. Hash diferente não prova que a ideia é nova. Conte peças, versões e arquivos separadamente. Um carrossel de cinco imagens continua sendo uma peça.

## Entrega

Forneça uma pasta organizada por peça e a tabela do lote. Subpastas por idioma e mistura quando necessário. Identifique capa, versão principal, arquivo limpo e efeitos. Se precisar compactar, reabra o pacote e confira a ordem. Um upload ao acervo, uma data de publicação e uma postagem em rede são ações diferentes. Execute somente as autorizadas e confirme cada resultado no destino.
