# Biblioteca Harry Potter

Aplicativo mobile de biblioteca de livros de **Harry Potter**, desenvolvido com
**Ionic + Angular + TypeScript** usando **arquitetura NgModules** (sem componentes
standalone) e consumindo dados reais da **PotterAPI**.

O usuário toca em **“Buscar Livros”**, a aplicação consulta a API, lista todos os
livros retornados (título e ano de publicação) e, ao selecionar um item, exibe um
card Ionic com o título completo, o ano, a capa real do livro e a **sinopse**
(`description`). Um campo de pesquisa (`ion-searchbar`) permite filtrar a lista por
título ou ano **sem** gerar novas requisições.

---

## Objetivo

Demonstrar, de forma prática, a integração entre um aplicativo Ionic/Angular e uma
API REST pública utilizando `HttpClient`, `Observable` e `subscribe()`, dentro de uma
arquitetura Angular baseada em **NgModules** e com separação clara de
responsabilidades (páginas, serviços, modelos, pipes e estilos).

---

## Funcionalidades implementadas

- **Estado inicial visual** que convida o usuário a explorar a biblioteca (nenhuma
  requisição é feita ao abrir o aplicativo).
- **Botão “Buscar Livros”** — único disparador da consulta à PotterAPI.
- **Indicador de carregamento** (`ion-spinner`) exibido durante a requisição.
- **Listagem dinâmica** de todos os livros retornados pela API usando `ion-list`,
  `ion-item` e a diretiva `*ngFor`.
- **Listagem com apenas título e ano de publicação** — sinopse, descrição, páginas
  e capa não aparecem na lista.
- **Pesquisa manual** com `ion-searchbar`:
  - aceita o **título completo**, qualquer **trecho do título** e o **ano de
    publicação**;
  - o filtro é aplicado **no cliente**, sobre a lista já carregada — digitar **nunca
    dispara uma nova requisição HTTP**;
  - a comparação **ignora maiúsculas/minúsculas** (`toLowerCase()`);
  - ao limpar o campo (botão “X” ou botão **“Limpar pesquisa”**), **todos os livros
    voltam a ser exibidos**;
  - quando nada corresponde ao termo, é exibida uma **mensagem amigável** com o
    termo pesquisado e a opção de limpar a pesquisa;
  - um contador informa quantos livros estão sendo exibidos no momento.
- **Extração robusta do ano** a partir do campo `releaseDate` (pipe
  `anoPublicacao`), funcionando com o formato da API (`Jun 26, 1997`) e também com
  datas ISO ou numéricas.
- **Seleção de livro por clique/toque**, com indicação visual do item selecionado.
- **Card de detalhes Ionic** (`ion-card`) exibido apenas após a seleção, contendo
  o título completo, o ano de publicação, a imagem da capa (URL real da API, com
  `alt` descritivo e proporção original preservada) e a **seção “Sinopse”**.
- **Sinopse** com a descrição real retornada pela API (`description`):
  - o texto é apresentado em parágrafo justificado e com entrelinha confortável;
  - descrições extensas (> 280 caracteres) são exibidas de forma resumida, com o
    botão **“Ler mais”** / **“Ler menos”**;
  - a sinopse é **reiniciada e atualizada automaticamente** ao selecionar outro
    livro;
  - quando a descrição não existe na API, é exibida a mensagem *“A sinopse deste
    livro não está disponível na biblioteca.”* — nenhuma descrição é inventada ou
    fixada no código.
- **Tratamento de erros** com mensagens amigáveis em português para falha de
  conexão, recurso não encontrado (404) e erro de servidor (5xx).
- **Botão “Tentar novamente”** para repetir a busca após um erro.
- **Bloqueio de requisições duplicadas** enquanto uma consulta está em andamento.
- **Tema de biblioteca mágica**: fundos azul-marinho/vinho, detalhes dourados,
  tipografia serifada, animações discretas e layout responsivo para celular,
  tablet e desktop.

---

## Tecnologias utilizadas

| Tecnologia | Versão | Finalidade |
|---|---|---|
| Ionic Framework | 8.8.21 | Componentes nativos (`ion-list`, `ion-item`, `ion-card`, `ion-spinner`, `ion-button`) |
| Angular | 20.3.35 | Framework, **NgModules**, `HttpClient`, `Observable`/`subscribe()` |
| TypeScript | ~5.9.3 | Tipagem do modelo e do serviço |
| RxJS | ~7.8.0 | Observables e tratamento de erro |
| zone.js | ~0.15.0 | Detecção de alterações (modo clássico, compatível com NgModules) |
| Vitest | 3.2.7 | Testes automatizados (executados pelo builder `@angular/build:unit-test`) |
| jsdom | 26.x | Ambiente de DOM para os testes |

> **Por que Angular 20 e não uma versão mais nova?**
> O Angular 21+ tornou o modo *zoneless* o padrão e depreciou `*ngFor`/`*ngIf`.
> Como a atividade exige obrigatoriamente **NgModules**, `*ngFor` e `*ngIf` com
> `subscribe()` e propriedades de classe, o Angular 20 (com `zone.js`) é a versão
> que garante total compatibilidade com todos os requisitos, sem códigos
> depreciados nem quebras de comportamento.

---

## API utilizada

- **Endpoint:** `https://potterapi-fedeperin.vercel.app/en/books`
- **Método:** `GET`
- **Resposta:** array JSON com os livros da coleção.

Campos relevantes utilizados pela aplicação:

| Campo | Uso na aplicação |
|---|---|
| `title` | Título exibido na listagem, na pesquisa e no card de detalhes |
| `originalTitle` | Título original — usado como alternativa na pesquisa |
| `releaseDate` | Data de publicação — o **ano** é extraído a partir deste campo |
| `cover` | URL da capa exibida no card de detalhes |
| `description` | Texto da **sinopse** exibida no card de detalhes |

Nenhum título, ano, sinopse ou URL de capa foi escrito manualmente no código: todos
os dados exibidos vêm da resposta real da API.

---

## Arquitetura NgModules

A aplicação **não utiliza componentes standalone**. Todo componente, diretiva e pipe
é declarado dentro de um `NgModule`:

- `AppModule` (`src/app/app.module.ts`)
  - declara `AppComponent`;
  - importa `BrowserModule`, `HttpClientModule`, `IonicModule.forRoot()` e
    `AppRoutingModule`;
  - registra `IonicRouteStrategy` como `RouteReuseStrategy`;
  - faz o *bootstrap* do `AppComponent` (`bootstrap: [AppComponent]`).
- `AppRoutingModule` (`src/app/app-routing.module.ts`)
  - define a rota `''` → redireciona para `home`;
  - carrega `HomePageModule` de forma *lazy* (`loadChildren`).
- `HomePageModule` (`src/app/pages/home/home.module.ts`)
  - declara `HomePage` e o pipe `AnoPublicacaoPipe`;
  - importa `CommonModule` (fornece `*ngFor` e `*ngIf`), `FormsModule`,
    `IonicModule` e `HomePageRoutingModule`.
- `HomePageRoutingModule` (`src/app/pages/home/home-routing.module.ts`)
  - associa o componente `HomePage` à rota interna da página.

O `bootstrap` da aplicação acontece em `src/main.ts` através de
`platformBrowserDynamic().bootstrapModule(AppModule)`, confirmando o uso da
arquitetura de módulos.

---

## Organização das principais pastas

```
biblioteca-harry-potter/
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── livro.ts                 # Interface TypeScript com os dados da API
│   │   ├── services/
│   │   │   └── livros.service.ts         # Comunicação HTTP com a PotterAPI
│   │   ├── pipes/
│   │   │   └── ano-publicacao.pipe.ts    # Extração do ano (pipe + função extrairAno)
│   │   ├── pages/
│   │   │   └── home/
│   │   │       ├── home.page.ts          # Lógica da tela (estado, pesquisa, eventos)
│   │   │       ├── home.page.html        # Template (interpolação, *ngIf, *ngFor)
│   │   │       ├── home.page.scss        # Estilos isolados da página
│   │   │       ├── home.module.ts        # NgModule da página
│   │   │       └── home-routing.module.ts
│   │   ├── app.module.ts                 # NgModule raiz
│   │   ├── app-routing.module.ts         # Rotas da aplicação
│   │   ├── app.component.ts              # Componente raiz
│   │   └── app.component.html
│   ├── theme/
│   │   └── variables.scss                # Paleta de cores do tema
│   ├── global.scss                       # Estilos globais
│   └── index.html
├── angular.json                          # Configuração de build, testes e lint
├── package.json                          # Dependências e scripts
├── ionic.config.json
├── capacitor.config.ts
└── README.md
```

---

## Pré-requisitos

- **Node.js** 20.19+ / 22.12+ / 24+ (validado com Node 24.23.0)
- **npm** 10+
- **Ionic CLI** instalado globalmente (`npm install -g @ionic/cli`)
- Navegador moderno (Chrome, Edge, Firefox ou Safari)

---

## Instalação

Clone o repositório e, dentro da pasta do projeto, instale as dependências:

```bash
npm install
```

---

## Execução

```bash
ionic serve
```

O Ionic CLI inicia o servidor de desenvolvimento e abre o aplicativo no
navegador. Também é possível iniciar diretamente pelo Angular CLI:

```bash
npm start
```

O aplicativo estará disponível em `http://localhost:8100` (porta padrão do Ionic).

Para gerar a versão de produção (saída em `www/`):

```bash
npm run build
```

---

## Como a listagem funciona

1. O usuário abre o aplicativo. Nenhuma requisição HTTP é realizada nesse momento —
   a tela exibe apenas o **estado inicial** (convite para explorar a biblioteca).
2. Ao clicar em **“Buscar Livros”**, o método `buscarLivros()` da `HomePage` é
   acionado pelo binding `(click)="buscarLivros()"`.
3. A página chama `LivrosService.buscarLivros()`, que executa
   `this.http.get<Livro[]>(this.apiUrl)` com o `HttpClient` e devolve um
   `Observable<Livro[]>`.
4. Enquanto a requisição está em andamento, `carregando` fica `true` e o
   `ion-spinner` aparece na tela.
5. No `subscribe()`, o callback `next` recebe o array da API e o assigna a
   `this.livros`; o callback `error` exibe a mensagem amigável em `this.erro`.
   Em ambos os casos `carregando` volta para `false`.
6. O template itera a lista com `*ngFor="let livro of livrosFiltrados"` dentro de um
   `ion-list`, renderizando um `ion-item` para cada livro.
7. Se o usuário clicar novamente enquanto a busca está em andamento, o método
   retorna imediatamente (`if (this.carregando) { return; }`), evitando
   requisições duplicadas.

Cada item da lista exibe **exclusivamente** o título (`{{ livro.title }}`) e o ano
(`{{ livro.releaseDate | anoPublicacao }}`). Sinopse, quantidade de páginas e
capa não são exibidas na listagem.

## Como a pesquisa manual funciona

A pesquisa é feita **no cliente**, sobre o array `livros` já carregado — por isso
**digitar nunca dispara uma nova requisição à PotterAPI**.

- O `ion-searchbar` usa `[(ngModel)]="termoBusca"` (o `FormsModule` já é
  importado pelo `HomePageModule`). O Ionic registra o
  `TextValueAccessorDirective` para `ion-searchbar`, portanto o modelo é
  atualizado a cada tecla digitada.
- A listagem percorre `livrosFiltrados`, um *getter* da `HomePage` que aplica o
  filtro:

  ```ts
  const termo = this.termoBusca.trim().toLowerCase();

  if (!termo) {
    return this.livros;          // campo vazio => todos os livros
  }

  return this.livros.filter((livro: Livro) => {
    const titulo = (livro.title ?? '').toLowerCase();
    const tituloOriginal = (livro.originalTitle ?? '').toLowerCase();
    const ano = extrairAno(livro.releaseDate);

    return titulo.includes(termo) || tituloOriginal.includes(termo) || ano.includes(termo);
  });
  ```

  - `toLowerCase()` em ambos os lados garante a **insensibilidade a
    maiúsculas/minúsculas**;
  - `includes()` permite buscar pelo **título completo** ou por **qualquer
    trecho** dele;
  - a comparação com o ano (extraído de `releaseDate` pela mesma função usada
    pelo pipe) permite buscar por **ano de publicação**;
  - com o termo vazio, o getter devolve a lista inteira.
- Quando `livrosFiltrados` fica vazio, o template exibe o painel
  `.no-results` com a mensagem **“Nenhum livro encontrado”**, o termo pesquisado
  e o botão **“Limpar pesquisa”** (`limparPesquisa()` define `termoBusca = ''`).
- O botão **“X”** nativo do `ion-searchbar` também é tratado
  (`(ionClear)="limparPesquisa()"`), restaurando a lista completa.

## Como o ano de publicação é extraído

O campo `releaseDate` da PotterAPI chega como texto (`"Jun 26, 1997"`). O pipe
`AnoPublicacaoPipe` (`src/app/pipes/ano-publicacao.pipe.ts`) centraliza a extração:

1. Se a data estiver vazia ou ausente (`null`/`undefined`), retorna `''`.
2. Aplica a expressão regular `/\b(19|20)\d{2}\b/`, que localiza um ano de quatro
   dígitos (faixa 1900–2099) em qualquer posição da string — funcionando para o
   formato da API, para datas ISO (`1997-06-26T00:00:00.000Z`) e para datas
   numéricas (`26/06/1997`).
3. Se nenhuma correspondência for encontrada, tenta converter a string com
   `new Date(...)` e usa `getFullYear()`.
4. Se também não for possível, retorna string vazia.

A implementação está na função `extrairAno()`, exportada pelo mesmo arquivo do
pipe. Assim, o pipe (usado na listagem e no card) e a pesquisa manual (que
compara o ano digitado) **compartilham exatamente a mesma lógica**, sem
duplicação de código.

Como o mesmo pipe é usado na listagem e no card de detalhes, o ano exibido é
sempre consistente e nunca é duplicado em outro campo.

## Como a seleção e a atualização do card funcionam

- Cada `ion-item` da lista possui `(click)="selecionarLivro(livro)"`.
- `selecionarLivro(livro)` apenas atribui o objeto recebido à propriedade
  `livroSelecionado` da página. **Não existe cópia dos dados** — o card usa
  diretamente a propriedade do livro selecionado como fonte de verdade.
- O card existe no template apenas dentro de um `*ngIf="livroSelecionado"`,
  portanto ele fica oculto antes de qualquer seleção.
- Ao selecionar outro livro, a mesma propriedade é substituída e o Angular
  atualiza automaticamente o título (`{{ livroSelecionado.title }}`), o ano
  (`{{ livroSelecionado.releaseDate | anoPublicacao }}`) e a imagem
  (`[src]="livroSelecionado.cover"`), com `alt` descritivo
  (`'Capa do livro ' + livroSelecionado.title`) e `object-fit: contain` +
  `height: auto` para preservar as proporções originais da capa.
- O item selecionado recebe realce visual por meio da classe
  `book-item--selected` (dourado + barra lateral).

### A seção “Sinopse”

A sinopse vem do campo `description` da PotterAPI e **só aparece no card do
livro selecionado** — nunca na listagem.

- `descricaoDoLivro()` devolve a descrição do livro selecionado já sem espaços
  desnecessários (`trim()`), ou `''` quando o campo não existe na resposta.
- `temDescricao()` indica se há sinopse; quando não há, o template exibe a
  mensagem *“A sinopse deste livro não está disponível na biblioteca.”*.
- `descricaoLonga()` compara o tamanho do texto com `limiteDescricao` (280
  caracteres). Se for extensa, aparece o botão **“Ler mais”** / **“Ler menos”**
  (`alternarDescricao()` alterna a flag `descricaoExpandida`).
- `descricaoExibida()` devolve o texto completo quando expandido; caso
  contrário, devolve um resumo que termina em uma palavra completa, seguido de
  reticências (`…`).
- `selecionarLivro()` redefine `descricaoExpandida = false`, garantindo que a
  sinopse do novo livro comece sempre no estado resumido e que o botão volte a
  exibir **“Ler mais”**.

---

## Testes automatizados

```bash
npm test
```

O runner **Vitest** é executado pelo builder `@angular/build:unit-test` sobre um
ambiente **jsdom**, cobrindo:

- **`src/app/services/livros.service.spec.ts`** — verificação do método e da URL
  do `GET`, emissão da lista retornada e conversão de falhas (0, 404 e 500) em
  mensagens em português.
- **`src/app/pages/home/home.page.spec.ts`** — ausência de requisição antes do
  clique, disparo da busca, estado de carregamento, bloqueio de requisições
  duplicadas, tratamento de erro, renderização da listagem via `*ngFor` e
  exibição/atualização do card de detalhes; **pesquisa manual** (título
  completo, trecho parcial, ano, insensibilidade a maiúsculas/minúsculas,
  limpeza do campo, mensagem de “nenhum resultado”, ausência de novas requisições
  durante a digitação e vínculo `ionInput` → `ngModel`) e **sinopse**
  (apresentação, atualização automática ao trocar de livro, ausência na
  listagem, “Ler mais”/“Ler menos”, reinício ao trocar de livro e mensagem
  para descrição indisponível).
- **`src/app/pipes/ano-publicacao.pipe.spec.ts`** — extração do ano em todos os
  formatos de data retornados pela API e em formatos alternativos, incluindo a
  função `extrairAno()` compartilhada com a pesquisa.
- **`src/app/app.component.spec.ts`** — criação do componente raiz.

Verificação de estilo (ESLint + angular-eslint):

```bash
npm run lint
```

---

## Como testar a aplicação

1. Execute `npm install` e, em seguida, `ionic serve`.
2. Abra `http://localhost:8100`.
3. **Antes da busca**: confirme que o estado inicial é exibido e que **nenhuma**
   requisição é disparada (no DevTools → aba *Network*, não deve haver chamada a
   `potterapi-fedeperin.vercel.app`).
4. Clique em **“Buscar Livros”**: um `ion-spinner` aparece durante a requisição e a
   listagem é preenchida com os 8 livros reais da API, mostrando apenas
   título e ano.
5. **Teste a pesquisa**: digite no campo de pesquisa um trecho do título
   (`chamber`), o título completo ou um ano (`2007`). A lista é filtrada
   imediatamente e **nenhuma requisição extra** aparece no *Network*. Use o botão
   “X” ou **“Limpar pesquisa”** para voltar a ver os 8 livros.
6. Digite um termo inexistente: deve aparecer a mensagem **“Nenhum livro
   encontrado”** com a opção de limpar a pesquisa.
7. Toque em um livro da lista: o card de detalhes passa a exibir título, ano, a
   capa real e a **Sinopse**. Use **“Ler mais”** para ler a descrição completa e
   toque em outro livro para ver a sinopse ser atualizada automaticamente.
8. Teste o tratamento de erro desligando a rede (DevTools → *Offline*) e clique
   em **“Buscar Livros”**: deve aparecer a mensagem amigável e o botão
   **“Tentar novamente”**.
9. Redimensione a janela (ou use o modo dispositivo do DevTools) para conferir o
   layout responsivo: uma coluna no celular e duas colunas (lista + card) a
   partir de 900px.

---

## Segurança e dependências

A análise de vulnerabilidades foi executada com `npm audit` durante o
desenvolvimento. Situação atual:

| Escopo | Resultado |
|---|---|
| Dependências de produção (`npm audit --omit=dev`) | **0 vulnerabilidades** |
| Todas as dependências (`npm audit`) | **3 moderadas** — apenas em `devDependencies` |

Para reduzir os avisos **sem** executar `npm audit fix --force` e **sem**
atualizações incompatíveis, foram aplicados `overrides` no `package.json`:

```json
"overrides": {
  "tinypool": "^2.2.0",
  "tar": "7.5.21",
  "glob": "^14.0.6",
  "minimatch": "^11.0.8"
}
```

Com isso, os avisos **críticos (2)** e **alto (1)** que existiam na cadeia do
Vitest e da CLI do Angular foram eliminados, restando apenas 3 avisos moderados:

- `vitest` / `@vitest/mocker` — a correção exige `vitest@5`, incompatível com o
  `peerDependencies` do `@angular/build@20` (`vitest ^3.1.1`).
- `@angular/build` — a correção exige `@angular/build@22`, incompatível com
  Angular 20 (`zone.js ~0.15`) e com a arquitetura NgModules solicitada.

- Ambos os avisos afetam **apenas a ferramenta de desenvolvimento/testes**, não o
  código executado pelo usuário. Atualizar para Angular 22/Vitest 5 exigiria
  abrir mão dos requisitos da atividade (NgModules com `*ngFor`/`*ngIf` e
  `zone.js`), portanto o risco residual foi aceito e documentado.

---

## Publicação

O projeto já possui um **repositório Git local inicializado**, com o histórico
versionado e as `.gitignore` configuradas para excluir `node_modules`, `www`,
`.angular` e demais artefatos de build.

**Nenhum `git push` foi executado** — o repositório remoto não foi criado e nada
foi publicado no GitHub. Para publicar manualmente:

```bash
git remote add origin <url-do-repositorio>
git push -u origin main
```

---
