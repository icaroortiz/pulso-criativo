# Como conferir o Pulso

Rode os comandos na raiz do repositório. As verificações locais usam arquivos temporários próprios. Nenhuma exige acesso a contas ou serviços de criação.

## Leitor de marca e motor

```sh
node --test tests/marca.test.cjs tests/motor.test.cjs
```

Use Node.js 20 ou mais recente. Os testes exercitam leitura de CSS, contrastes, fontes, separação de temas, efeitos, formato, etapas do CLI, geração de HTML e proteção de arquivos. Alguns testes criam links simbólicos em diretórios temporários. Se o sistema não permitir, confira quais foram pulados.

## Navegador

Instale as dependências de [renderização](../skills/pulso-criativo/references/motor.md) num ambiente confiável. O módulo `playwright` deve estar acessível ao script no repositório ou via `NODE_PATH`. Use `PULSO_CHROME` para apontar a um Chromium local, se necessário.

```sh
node tests/player.cjs
```

O teste abre as prévias offline. Verifica 1440 × 900 e 390 × 844 com simulação de toque no Chromium. Em cada tamanho percorre um Reel com efeitos, a versão sem áudio, o carrossel e o post. Confere gestos, controles, foco, navegação no tempo, áreas clicáveis e margens. Intercepta a cópia da legenda para não mudar a área de transferência real. A simulação não substitui a verificação em aparelhos físicos.

## Exportação

Descompacte o [pacote de demonstrações](https://github.com/icaroortiz/pulso-criativo/releases/download/v1.0.0/Pulso-Demos-1.0.0.zip) ou gere as quatro saídas em uma pasta nova. Para o verificador, use FFprobe no PATH e as fontes da mesma versão do pacote.

```sh
node skills/pulso-criativo/scripts/pulso.cjs render skills/pulso-criativo/assets/produto Pulso-Demos/Velo-Reel
node skills/pulso-criativo/scripts/pulso.cjs render skills/pulso-criativo/assets/editorial Pulso-Demos/Coare-Carrossel
node skills/pulso-criativo/scripts/pulso.cjs render skills/pulso-criativo/assets/editorial Pulso-Demos/Coare-Post --post
node skills/pulso-criativo/scripts/pulso.cjs render examples/folhario Pulso-Demos/Folhario-Post
node tests/entrega.cjs Pulso-Demos
```

Os hashes se referem à execução que criou os arquivos. Outra máquina pode renderizar pixels diferentes por causa de fontes ou do navegador. Antes da entrega, examine a prancha, reproduza o filme, navegue pela prévia e abra cada PNG no tamanho de leitura. Siga o [roteiro de revisão](../skills/pulso-criativo/references/qualidade.md).
