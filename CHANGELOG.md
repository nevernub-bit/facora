# Histórico de versões — FACORA

Todas as versões publicadas da FACORA são registradas neste arquivo.

- **Padrão:** versionamento semântico (`MAJOR.MINOR.PATCH`).
- **Fonte única da versão:** `js/versao.js`.
- **Ordem:** a versão mais recente fica no topo.

## Registro

### FACORA 1.1.3 — 13/12/2026

**Cliente, numeração e logotipos**

- Cliente não identificado: a etapa do cliente passa a aceitar “Pessoa / Empresa” ou “Cliente não identificado”. A segunda opção oculta os campos, dispensa o preenchimento e imprime “CLIENTE NÃO IDENTIFICADO” no mesmo espaço do documento.
- Número do orçamento editável: o campo aceita texto com dígitos, hífen e barra, preserva zeros à esquerda e valida o valor. A sequência automática acompanha números maiores e não retrocede.
- Biblioteca de logotipos: 12 símbolos profissionais originais, além de “logotipo próprio” e “sem logotipo”. O símbolo usa o mesmo espaço do cabeçalho, nas três paletas e nos dois tamanhos.
- Correção: a sequência automática é comparada com o maior valor entre o rascunho e o contador do navegador, sem retrocesso.

### FACORA 1.1.2 — 12/12/2026

**Revisão editorial**

- Simplificação editorial da página Quem Somos, com quatro partes e um único botão no hero.
- Eliminação de textos e seções repetitivas nas páginas institucionais.
- Simplificação da Política de Privacidade, sem o resumo de transparência.
- Índice único com 12 links, adaptado por CSS e JavaScript.
- Correção definitiva da data fixa da política.

### FACORA 1.1.1 — 13/12/2026

**Refinamento visual e acessibilidade**

- Refinamento visual da página Quem Somos, com nova composição institucional.
- Refinamento visual da Política de Privacidade, com resumo de transparência e índice de navegação.
- Correção de contraste e dos estados visuais do botão principal.
- Ajustes de responsividade do menu institucional.
- Melhorias na navegação por âncoras e no índice da Política de Privacidade.

### FACORA 1.1.0 — 13/12/2026

**Novas funcionalidades**

- Criação da página Quem Somos, com a apresentação do projeto e do fundador, sem fotografia.
- Criação da página Política de Privacidade, com informações sobre armazenamento local, prazos dos rascunhos, compartilhamento, serviços externos e direitos dos titulares.
- Inclusão do link “Quem somos” no menu principal e dos links “Quem somos”, “Política de Privacidade” e “Contato” no rodapé.
- Ligação entre a página inicial e as duas páginas institucionais, com retorno à página inicial e link entre as páginas.
- Maior transparência sobre armazenamento, privacidade e funcionamento da plataforma.

### FACORA 1.0.1 — 12/12/2026

**Correções e estabilização**

- Correção da sobreposição na seção de condições comerciais do PDF.
- Correção da paginação de serviços com descrições extensas.
- Correção do alinhamento das continuações das condições comerciais.
- Correção da navegação para campos inválidos.
- Melhoria na preservação das cores de logotipos SVG.
- Correção da indicação de paginação na prévia.
- Atualização do jsPDF para 4.2.1.
- Atualização do jsPDF-AutoTable para 5.0.9.
- Correção das mensagens de validação do título do orçamento.

### FACORA 1.0.0 — Lançamento inicial

Primeira versão pública da plataforma de geração de orçamentos.

---

## Como registrar uma nova versão

Toda nova publicação deve ter:

1. Número da versão, conforme o padrão `MAJOR.MINOR.PATCH`.
2. Data da atualização.
3. Classificação: MAJOR, MINOR ou PATCH.
4. Resumo das alterações.
5. Registro neste arquivo (`CHANGELOG.md`), no topo da lista.
6. Commit correspondente no GitHub.
7. Histórico preservado, para permitir reversão.

Passo a passo:

1. Altere a versão em `js/versao.js` (único ponto de configuração).
2. Adicione a entrada neste arquivo, com data e classificação.
3. Atualize a versão em destaque no `README.md`, se ela aparecer lá.
4. Faça o commit e a publicação.

## Classificação das alterações

| Tipo | Quando usar | Exemplo |
|---|---|---|
| **MAJOR** | Alterações estruturais significativas, mudanças incompatíveis ou reformulação importante da plataforma. | 1.1.0 → 2.0.0 |
| **MINOR** | Novas funcionalidades ou recursos relevantes, mantendo compatibilidade com o funcionamento existente. | 1.0.1 → 1.1.0 |
| **PATCH** | Correções de erros, ajustes técnicos, melhorias de estabilidade e pequenos refinamentos. | 1.0.0 → 1.0.1 |

A versão não muda a cada alteração de arquivo. A numeração depende da natureza da atualização.

## Exemplos de entradas futuras (ilustrativos)

### FACORA 1.0.2 — Correções

- Correção de um problema identificado na geração do PDF.

### FACORA 1.2.0 — Novas funcionalidades

- Inclusão de biblioteca de símbolos profissionais.
- Melhorias na experiência de utilização.

Os exemplos acima são apenas modelos de escrita. Não registram funcionalidades implementadas.
