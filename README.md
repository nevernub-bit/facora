# FACORA — Orçar nunca foi tão simples

Aplicação web para criar, personalizar e compartilhar orçamentos profissionais da construção civil. O usuário preenche os dados da empresa, do cliente, do orçamento e dos serviços; a aplicação monta a prévia, gera o PDF com a identidade da empresa cadastrada e envia a mensagem com o arquivo pelo WhatsApp.

O projeto tem duas áreas na mesma página:

- **Site institucional** (`#site`): apresentação, vantagens, demonstração do documento, como funciona e chamadas para ação.
- **Ferramenta de orçamentos** (`#app`): formulário em cinco etapas, resumo de valores, prévia do documento e janela de envio pelo WhatsApp.
- **Páginas institucionais**: `quem-somos.html` apresenta a origem do projeto e seu responsável; `politica-de-privacidade.html` descreve o tratamento das informações.

Não há cadastro de usuário, servidor ou banco de dados. Os dados da empresa, o contador e o rascunho do orçamento ficam no navegador.

**Versão atual: FACORA v1.1.0.** O histórico completo está em [`CHANGELOG.md`](CHANGELOG.md).

---

## 1. Tecnologias utilizadas

| Camada | Tecnologia |
|---|---|
| HTML | HTML5 semântico, um único arquivo (`index.html`) |
| CSS | CSS3 puro, com variáveis CSS e media queries (`css/styles.css`) |
| JavaScript | JavaScript ES5/ES6 no navegador, sem framework e sem transpilação (`js/app.js`) |
| PDF | jsPDF 4.2.1 + jsPDF-AutoTable 5.0.9 (arquivos locais em `vendor/`) |
| Fontes | Inter, carregada do Google Fonts |
| Identidade visual | SVG (logotipo e ícone) e PNG (versões raster) em `assets/brand/` |
| Compartilhamento | Web Share API (nível 2, com arquivos) e link `wa.me` como alternativa |

Não existe framework de front-end, bundler, gerenciador de pacotes ou etapa de compilação. A aplicação é estática e roda direto no navegador.

---

## 2. Estrutura de pastas

```
FACORA/
├── index.html                  Página única: site institucional + ferramenta
├── quem-somos.html             Página institucional: origem e responsável pelo projeto
├── politica-de-privacidade.html  Página institucional: tratamento das informações
├── README.md                   Este documento
├── CHANGELOG.md                Histórico de versões e regras de publicação
├── .env.example                Variáveis de ambiente (nenhuma obrigatória)
├── css/
│   └── styles.css              Todos os estilos (site, ferramenta, PDF na tela, modal)
├── js/
│   ├── versao.js               Versão da aplicação (fonte única)
│   └── app.js                  Toda a lógica: etapas, cálculos, prévia, PDF e envio
├── assets/
│   └── brand/
│       ├── facora-logo.svg                  Logotipo horizontal completo
│       ├── facora-logo.png                  Logotipo horizontal completo (PNG 410×104)
│       ├── facora-logo-compacto.svg         Logotipo sem assinatura
│       ├── facora-logo-compacto.png         Logotipo sem assinatura (PNG 410×96)
│       ├── facora-simbolo.svg               Símbolo isolado
│       ├── facora-simbolo.png               Símbolo isolado (PNG 384×384)
│       ├── facora-logo-monocromatico.svg    Versão em uma cor
│       ├── facora-logo-monocromatico.png    Versão em uma cor (PNG 410×104)
│       ├── facora-simbolo-monocromatico.svg Símbolo em uma cor
│       ├── facora-logo-escuro.svg           Versão para fundo escuro
│       ├── facora-logo-escuro.png           Versão para fundo escuro (PNG 410×104)
│       ├── facora-logo-compacto-escuro.svg  Logotipo compacto para fundo escuro
│       ├── facora-simbolo-escuro.svg        Símbolo para fundo escuro
│       ├── favicon.svg                      Favicon vetorial
│       ├── favicon-16.png                   Favicon 16×16
│       ├── favicon-32.png                   Favicon 32×32
│       ├── favicon-48.png                   Favicon 48×48
│       ├── apple-touch-icon.png             Ícone iOS 180×180
│       ├── icon-192.png                     Ícone da aplicação 192×192
│       ├── icon-512.png                     Ícone da aplicação 512×512
│       └── icon-maskable.svg                Ícone com área de segurança (maskable)
└── vendor/
    ├── jspdf.umd.min.js                     jsPDF 4.2.1 (licença MIT)
    └── jspdf.plugin.autotable.min.js        jsPDF-AutoTable 5.0.9 (licença MIT)
```

---

## 3. Dependências

Não há `package.json`, `node_modules` ou instalação de pacotes. As duas bibliotecas de PDF já estão incluídas em `vendor/` e são carregadas por `<script>` no fim do `index.html`:

| Biblioteca | Versão | Função | Origem |
|---|---|---|---|
| jsPDF | 4.2.1 | Cria o documento PDF | https://github.com/parallax/jsPDF |
| jsPDF-AutoTable | 5.0.9 | Monta a tabela de serviços no PDF | https://github.com/simonbengtsson/jsPDF-AutoTable |

Dependência externa em tempo de execução: **Google Fonts** (família Inter). Sem internet, o navegador usa `system-ui`, `Segoe UI`, Roboto ou Arial como reserva.

---

## 4. Instalação

Não há instalação de dependências. Basta ter os arquivos e um servidor HTTP simples.

Pré-requisitos:

- Qualquer navegador moderno (Chrome, Edge, Firefox ou Safari).
- Opcional: Python 3 ou Node.js para servir os arquivos localmente.

Para servir com Python:

```bash
python3 -m http.server 3000 --bind 0.0.0.0
```

Para servir com Node.js:

```bash
npx serve . -l 3000
```

Depois abra `http://localhost:3000`.

> Abrir o `index.html` direto pelo sistema de arquivos (`file://`) funciona para navegar, mas o compartilhamento nativo com arquivo e o download do PDF podem ser bloqueados pelo navegador. Use um servidor local.

---

## 5. Como executar localmente

1. Coloque a pasta `FACORA` em qualquer diretório.
2. Inicie o servidor (`python3 -m http.server 3000` ou `npx serve . -l 3000`).
3. Abra `http://localhost:3000`.
4. Clique em **Criar orçamento** para abrir a ferramenta.
5. Preencha as cinco etapas, gere o PDF e teste o envio pelo WhatsApp.

Fluxo das cinco etapas: **Empresa → Cliente → Orçamento → Serviços → Revisão e PDF**.

---

## 6. Como gerar a versão de produção

Não existe build. O projeto em `index.html`, `css/`, `js/`, `assets/` e `vendor/` já é a versão de produção. Para publicar:

1. Copie esses arquivos e pastas para o servidor ou hospedagem estática.
2. Mantenha os caminhos relativos (`css/styles.css`, `js/app.js`, `assets/brand/...`, `vendor/...`).
3. Ative HTTPS. O compartilhamento nativo (`navigator.share`) exige contexto seguro.

Opcional, sem mudar o funcionamento: minificar `css/styles.css` e `js/app.js` e servir os arquivos com compressão gzip/brotli.

---

## 7. Como realizar a publicação

A aplicação é 100% estática (`index.html` na raiz). Qualquer hospedagem de arquivos estáticos funciona:

- **Netlify / Vercel / Cloudflare Pages**: publique a pasta do projeto; não há comando de build nem diretório de saída.
- **GitHub Pages**: envie o conteúdo para o repositório e ative o Pages na branch principal.
- **Servidor próprio (Nginx, Apache)**: copie os arquivos para a raiz pública; não é necessário PHP, Node.js ou banco de dados.
- **Sites / Freebuff**: publicado como site estático.

Não há variáveis de ambiente, funções de servidor ou etapas de pós-processamento.

---

## 8. Configurações e variáveis de ambiente

**Nenhuma variável de ambiente é necessária.** A aplicação não consome serviços externos com chave, não tem back-end e não faz chamadas autenticadas.

`.env.example` está incluído apenas para documentar esse fato, sem valores secretos.

Configurações que existem no código:

| Configuração | Onde | Valor atual |
|---|---|---|
| Nome e telefone da empresa | Etapa 1, salvos em `localStorage` | Preenchidos pelo usuário |
| Tema do PDF | Etapa 5 → “Identidade visual do orçamento” | `institucional`, `executivo` ou `moderno` |
| Tamanho do logotipo no PDF | Etapa 5 → “Tamanho do logotipo” | `padrao` ou `grande` |
| Modelos de mensagem do WhatsApp | `MSG_MODELOS` em `js/app.js` | profissional, simples, comercial e formal |

---

## 9. Geração do PDF

- Biblioteca: **jsPDF 4.2.1** com **jsPDF-AutoTable 5.0.9**, ambas locais em `vendor/`.
- Formato: A4 retrato (595,3 × 841,9 pt).
- Conteúdo: cabeçalho com o logotipo **da empresa cadastrada pelo usuário**, dados da empresa, número e datas, dados do cliente, tabela de serviços, subtotal, desconto, acréscimos, total, condições, assinaturas e rodapé.
- O logotipo da FACORA **não** aparece no PDF. O documento pertence à empresa que emite o orçamento.
- Os três temas (`institucional`, `executivo`, `moderno`) estão definidos em `TEMAS` no `js/app.js`.
- O logotipo é lido como Data URL e inserido no PDF; o tamanho (`padrao`/`grande`) é aplicado no momento da geração.

## 10. Compartilhamento pelo WhatsApp

- **Caminho principal:** Web Share API com arquivo e texto juntos.
  - Verifica `navigator.canShare({ files: [file] })`.
  - Chama `navigator.share({ files, title, text })`.
  - O texto usa o modelo escolhido e o nome exato do cliente cadastrado na etapa 2.
- **Alternativa, quando o aparelho não compartilha arquivo e texto juntos:**
  - Copia a mensagem para a área de transferência.
  - Baixa o PDF.
  - Disponibiliza o botão “Abrir WhatsApp” para o usuário acionar manualmente, evitando bloqueio de pop-up.
  - Mantém também o botão “Baixar PDF” para obter exatamente o arquivo preparado para compartilhar.
  - O link abre com o texto selecionado; o PDF deve ser anexado manualmente na conversa.
- **Botão “Copiar mensagem”** disponível na janela para copiar o texto em qualquer situação.
- Não há integração com a API oficial do WhatsApp; o envio depende do aplicativo instalado no aparelho.

## 11. Armazenamento dos dados

- **`localStorage`**, no próprio navegador:
  - `orcabem:empresa:v1`: dados da empresa e logotipo (Data URL).
  - `orcabem:sequencia:v1`: contador do número do orçamento.
- `facora:rascunho:v1`: cliente, orçamento, serviços, valores, tema e etapa atual, salvos automaticamente e retidos por até 30 dias.
- O rascunho pode ser descartado pelo botão “Descartar rascunho”. Dados locais não são criptografados; em dispositivos compartilhados, descarte o rascunho ao terminar.
- Nada é enviado para servidores. Limpar os dados do navegador apaga as informações salvas.

Os valores monetários usam o padrão brasileiro: `1234,56` ou `1.234,56`. O cálculo converte os preços unitários em centavos e arredonda cada item para centavos antes de somar; percentuais de desconto aceitam até duas casas decimais.

Para manter os cálculos e a composição do PDF dentro dos limites numéricos seguros, cada quantidade aceita até 100.000, os valores monetários e os totais até R$ 99.999.999.999,99 e cada descrição de serviço até 5.000 caracteres. O número de serviços não tem limite imposto pela interface.

Os logotipos enviados são verificados pelo conteúdo, decodificados e convertidos para PNG antes de salvar. São aceitos PNG, JPEG, WebP e SVG; a imagem de origem deve ter no máximo 2,5 MB, 4096 px por lado e 16 megapixels. A cópia convertida é limitada a 512 px.

O número de orçamento é reservado no armazenamento local ao iniciar um orçamento. Isso reduz reutilização acidental no mesmo perfil do navegador, mas não garante unicidade entre abas abertas simultaneamente, perfis, navegadores, instalações ou dispositivos. Para garantia global seria necessário um serviço central.

## 12. Serviços externos e infraestrutura

| Serviço | Uso | Obrigatório |
|---|---|---|
| Google Fonts | Fonte Inter | Não (há fontes de reserva) |
| WhatsApp (aplicativo ou web) | Destino do envio | Não (o PDF pode ser baixado) |
| Hospedagem estática | Publicação | Sim, para acesso público |

Não há back-end, banco de dados, autenticação, analytics ou pagamentos no código.

## 13. Segurança e dados

- Nenhuma senha, token, chave privada ou credencial está incluída no projeto.
- Nenhum dado real de cliente está incluído no pacote.
- A pasta de arquivos de referência usada durante o desenvolvimento (`files/`) não faz parte desta exportação.
- O logotipo, os dados da empresa e os rascunhos de orçamento ficam apenas no `localStorage` do navegador, sem criptografia local.

## 14. Navegadores suportados

Chrome, Edge, Firefox e Safari em versões atuais, no computador e no celular. O compartilhamento nativo com arquivo funciona melhor em celulares com HTTPS; nos demais casos, a alternativa com cópia da mensagem e download do PDF é usada automaticamente.

---

## 15. Versionamento e histórico

**Versão atual: FACORA v1.1.0.**

### Padrão

Versionamento semântico: `MAJOR.MINOR.PATCH`.

| Parte | Significado |
|---|---|
| **MAJOR** | Alterações estruturais significativas, mudanças incompatíveis ou reformulação importante da plataforma. |
| **MINOR** | Novas funcionalidades ou recursos relevantes, mantendo compatibilidade com o funcionamento existente. |
| **PATCH** | Correções de erros, ajustes técnicos, melhorias de estabilidade e pequenos refinamentos. |

Exemplos: 1.0.0 → 1.0.1 (correção de erros); 1.0.1 → 1.1.0 (nova funcionalidade); 1.1.0 → 2.0.0 (mudança estrutural significativa).

A versão não muda a cada alteração de arquivo. A numeração depende da natureza da atualização.

### Onde a versão fica

A versão tem um único ponto de configuração: `js/versao.js`.

```js
window.FACORA_VERSAO = '1.1.0';
```

Esse arquivo é carregado antes de `js/app.js`. O rodapé do site mostra `FACORA v1.1.0` a partir desse valor; nenhum outro arquivo repete o número da versão.

### Páginas institucionais

`quem-somos.html` e `politica-de-privacidade.html` são páginas estáticas. Elas usam o mesmo cabeçalho, rodapé e folha de estilo da página inicial. Cada uma carrega `js/versao.js` e um script curto na própria página, que preenche o ano, a versão do rodapé e o menu móvel. A ferramenta de orçamentos (`js/app.js`) continua carregada apenas em `index.html`.

A data de “Última atualização” da Política de Privacidade é 12/12/2026 e deve ser revista em cada alteração do texto.

### Histórico

O histórico completo fica em [`CHANGELOG.md`](CHANGELOG.md), com a versão mais recente no topo.

### Como registrar futuras atualizações

1. Defina o tipo da alteração: MAJOR, MINOR ou PATCH.
2. Altere a versão em `js/versao.js` (único ponto).
3. Adicione a entrada no `CHANGELOG.md`, com versão, data, classificação e resumo das alterações.
4. Atualize a versão indicada neste README, se ela aparecer aqui.
5. Faça o commit no GitHub com uma mensagem clara.
6. Publique. O histórico anterior fica preservado e permite reversão.

Toda publicação deve ter: número da versão, data, classificação, resumo das alterações, registro no `CHANGELOG.md`, commit correspondente e histórico preservado.

---

© 2026 FACORA. Todos os direitos reservados.
