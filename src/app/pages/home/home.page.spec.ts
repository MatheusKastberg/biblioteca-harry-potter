import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { HomePageModule } from './home.module';
import { HomePage } from './home.page';
import { Livro } from '../../models/livro';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let httpMock: HttpTestingController;

  const url = 'https://potterapi-fedeperin.vercel.app/en/books';

  /** Descrição extensa usada para validar o botão "Ler mais". */
  const descricaoLonga =
    'Harry Potter nunca imaginaria que as férias na casa dos seus tios seriam ' +
    'transformadas em uma aventura extraordinária. Ao descobrir que é um mago, ' +
    'ele ingressa em Hogwarts, uma escola de magia e feitiçaria, onde conhecerá ' +
    'amigos inseparáveis, Professor Dumbledore e as perigosas provas que marcam ' +
    'o início de uma saga que mudará para sempre o mundo da magia.';

  const livrosFake: Livro[] = [
    {
      number: 1,
      title: 'Harry Potter and the Sorcerer\'s Stone',
      originalTitle: 'Harry Potter and the Sorcerer\'s Stone',
      releaseDate: 'Jun 26, 1997',
      description: 'Descrição de exemplo',
      pages: 223,
      cover: 'https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/1.png',
      index: 0,
    },
    {
      number: 2,
      title: 'Harry Potter and the Chamber of Secrets',
      originalTitle: 'Harry Potter and the Chamber of Secrets',
      releaseDate: 'Jul 2, 1998',
      description: descricaoLonga,
      pages: 251,
      cover: 'https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/2.png',
      index: 1,
    },
  ];

  /** Carrega a lista de livros de exemplo e atualiza a view. */
  function carregarLivros(livros: Livro[] = livrosFake): void {
    component.buscarLivros();
    httpMock.expectOne(url).flush(livros);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageModule, RouterModule.forRoot([]), HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve ser criado corretamente', () => {
    expect(component).toBeTruthy();
  });

  it('não deve realizar requisição à API antes do clique no botão', () => {
    httpMock.expectNone(url);
    expect(component.livros).toEqual([]);
    expect(component.carregando).toBe(false);
    expect(component.livroSelecionado).toBeNull();
  });

  it('deve buscar os livros ao acionar o método de busca', () => {
    component.buscarLivros();

    const requisicao = httpMock.expectOne(url);
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(livrosFake);

    expect(component.livros.length).toBe(2);
    expect(component.carregando).toBe(false);
  });

  it('deve manter o estado de carregamento enquanto a requisição está em andamento', () => {
    component.buscarLivros();

    expect(component.carregando).toBe(true);

    httpMock.expectOne(url).flush(livrosFake);

    expect(component.carregando).toBe(false);
  });

  it('não deve executar requisições duplicadas enquanto uma busca está em andamento', () => {
    component.buscarLivros();
    component.buscarLivros();

    httpMock.expectOne(url).flush(livrosFake);
  });

  it('deve apresentar mensagem de erro e encerrar o carregamento em caso de falha', () => {
    component.buscarLivros();

    httpMock
      .expectOne(url)
      .flush('Falha', { status: 500, statusText: 'Server Error' });

    expect(component.carregando).toBe(false);
    expect(component.erro).toContain('servidor da biblioteca está indisponível');
    expect(component.livros).toEqual([]);
  });

  it('deve atualizar o livro selecionado ao clicar em um item da lista', () => {
    component.buscarLivros();
    httpMock.expectOne(url).flush(livrosFake);

    component.selecionarLivro(livrosFake[1]);
    fixture.detectChanges();

    expect(component.livroSelecionado).toBe(livrosFake[1]);
    expect(component.livroSelecionado?.title).toBe('Harry Potter and the Chamber of Secrets');
  });

  it('deve exibir o card de detalhes apenas quando houver livro selecionado', () => {
    component.buscarLivros();
    httpMock.expectOne(url).flush(livrosFake);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ion-card.details-card')).toBeNull();

    component.selecionarLivro(livrosFake[0]);
    fixture.detectChanges();

    const card = fixture.nativeElement.querySelector('ion-card.details-card');
    expect(card).not.toBeNull();
    expect(card.textContent).toContain('Harry Potter and the Sorcerer\'s Stone');
    expect(card.textContent).toContain('1997');
  });

  it('deve listar os livros retornados usando *ngFor', () => {
    component.buscarLivros();
    httpMock.expectOne(url).flush(livrosFake);
    fixture.detectChanges();

    const itens = fixture.nativeElement.querySelectorAll('ion-item.book-item');
    expect(itens.length).toBe(2);
    expect(itens[0].textContent).toContain('Harry Potter and the Sorcerer\'s Stone');
    expect(itens[0].textContent).toContain('1997');
  });

  /* ------------------------------------------------------------------ */
  /* Pesquisa manual                                                     */
  /* ------------------------------------------------------------------ */

  it('deve exibir o campo de pesquisa com ion-searchbar', () => {
    expect(fixture.nativeElement.querySelector('ion-searchbar')).not.toBeNull();
  });

  it('deve filtrar os livros pelo título completo', () => {
    carregarLivros();

    component.termoBusca = 'Harry Potter and the Chamber of Secrets';
    fixture.detectChanges();

    expect(component.livrosFiltrados.length).toBe(1);
    expect(component.livrosFiltrados[0].title).toBe('Harry Potter and the Chamber of Secrets');
    expect(fixture.nativeElement.querySelectorAll('ion-item.book-item').length).toBe(1);
  });

  it('deve filtrar os livros por trecho parcial do título', () => {
    carregarLivros();

    component.termoBusca = 'chamber';
    fixture.detectChanges();

    expect(component.livrosFiltrados.length).toBe(1);
    expect(component.livrosFiltrados[0].number).toBe(2);
  });

  it('deve filtrar os livros pelo ano de publicação', () => {
    carregarLivros();

    component.termoBusca = '1997';
    fixture.detectChanges();

    expect(component.livrosFiltrados.length).toBe(1);
    expect(component.livrosFiltrados[0].title).toContain('Sorcerer');
  });

  it('deve ignorar diferenças entre maiúsculas e minúsculas', () => {
    carregarLivros();

    component.termoBusca = 'HARRY POTTER AND THE SORCERER\'S STONE';
    fixture.detectChanges();

    expect(component.livrosFiltrados.length).toBe(1);
    expect(component.livrosFiltrados[0].number).toBe(1);
  });

  it('deve apresentar todos os livros novamente ao limpar a pesquisa', () => {
    carregarLivros();

    component.termoBusca = 'chamber';
    fixture.detectChanges();
    expect(component.livrosFiltrados.length).toBe(1);

    component.limparPesquisa();
    fixture.detectChanges();

    expect(component.termoBusca).toBe('');
    expect(component.livrosFiltrados.length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('ion-item.book-item').length).toBe(2);
  });

  it('deve apresentar mensagem amigável quando nenhum resultado for encontrado', () => {
    carregarLivros();

    component.termoBusca = 'livro-que-nao-existe';
    fixture.detectChanges();

    const mensagem = fixture.nativeElement.querySelector('.no-results');
    expect(mensagem).not.toBeNull();
    expect(mensagem.textContent).toContain('Nenhum livro encontrado');
    expect(mensagem.textContent).toContain('livro-que-nao-existe');
    expect(fixture.nativeElement.querySelectorAll('ion-item.book-item').length).toBe(0);
  });

  it('não deve realizar novas requisições durante a digitação da pesquisa', () => {
    carregarLivros();

    component.termoBusca = 'h';
    fixture.detectChanges();
    component.termoBusca = 'ha';
    fixture.detectChanges();
    component.termoBusca = 'har';
    fixture.detectChanges();

    httpMock.expectNone(url);
  });

  it('deve atualizar o modelo a partir do evento ionInput do ion-searchbar', () => {
    carregarLivros();

    const searchbar = fixture.nativeElement.querySelector('ion-searchbar');
    searchbar.value = '1998';
    searchbar.dispatchEvent(new CustomEvent('ionInput'));
    fixture.detectChanges();

    expect(component.termoBusca).toBe('1998');
    expect(component.livrosFiltrados.length).toBe(1);
    expect(component.livrosFiltrados[0].number).toBe(2);
  });

  /* ------------------------------------------------------------------ */
  /* Sinopse no card de detalhes                                         */
  /* ------------------------------------------------------------------ */

  it('deve exibir a sinopse do livro selecionado no card de detalhes', () => {
    carregarLivros();

    component.selecionarLivro(livrosFake[0]);
    fixture.detectChanges();

    const sinopse = fixture.nativeElement.querySelector('.synopsis');
    expect(sinopse).not.toBeNull();
    expect(sinopse.textContent).toContain('Sinopse');
    expect(sinopse.textContent).toContain('Descrição de exemplo');
  });

  it('deve atualizar a sinopse automaticamente ao selecionar outro livro', () => {
    carregarLivros();

    component.selecionarLivro(livrosFake[0]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.synopsis').textContent).toContain('Descrição de exemplo');

    component.selecionarLivro(livrosFake[1]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.synopsis').textContent).toContain('Harry Potter nunca imaginaria');
  });

  it('não deve exibir a sinopse na listagem principal', () => {
    carregarLivros();

    component.selecionarLivro(livrosFake[0]);
    fixture.detectChanges();

    const lista = fixture.nativeElement.querySelector('.book-list');
    expect(lista.textContent).not.toContain('Descrição de exemplo');
    expect(lista.querySelector('.synopsis')).toBeNull();
  });

  it('deve resumir sinopses extensas e exibir o botão "Ler mais"', () => {
    carregarLivros();

    component.selecionarLivro(livrosFake[1]);
    fixture.detectChanges();

    const botao = fixture.nativeElement.querySelector('.toggle-description-button');
    expect(botao).not.toBeNull();
    expect(botao.textContent).toContain('Ler mais');
    expect(component.descricaoLonga()).toBe(true);
    expect(component.descricaoExibida().length).toBeLessThan(descricaoLonga.length);
    expect(component.descricaoExibida().endsWith('…')).toBe(true);
  });

  it('deve exibir a sinopse completa ao alternar "Ler mais" e "Ler menos"', () => {
    carregarLivros();

    component.selecionarLivro(livrosFake[1]);
    fixture.detectChanges();

    component.alternarDescricao();
    fixture.detectChanges();

    expect(component.descricaoExpandida).toBe(true);
    expect(component.descricaoExibida()).toBe(descricaoLonga);
    expect(fixture.nativeElement.querySelector('.toggle-description-button').textContent).toContain('Ler menos');

    component.alternarDescricao();
    fixture.detectChanges();

    expect(component.descricaoExpandida).toBe(false);
    expect(fixture.nativeElement.querySelector('.toggle-description-button').textContent).toContain('Ler mais');
  });

  it('deve reiniciar a sinopse expandida ao selecionar outro livro', () => {
    carregarLivros();

    component.selecionarLivro(livrosFake[1]);
    component.alternarDescricao();
    expect(component.descricaoExpandida).toBe(true);

    component.selecionarLivro(livrosFake[0]);
    expect(component.descricaoExpandida).toBe(false);
  });

  it('deve apresentar mensagem apropriada quando a descrição estiver indisponível', () => {
    const livroSemDescricao: Livro = { ...livrosFake[0], description: '' };
    carregarLivros([livroSemDescricao]);

    component.selecionarLivro(livroSemDescricao);
    fixture.detectChanges();

    expect(component.temDescricao()).toBe(false);
    const sinopse = fixture.nativeElement.querySelector('.synopsis');
    expect(sinopse.textContent).toContain('não está disponível');
    expect(fixture.nativeElement.querySelector('.toggle-description-button')).toBeNull();
  });
});
