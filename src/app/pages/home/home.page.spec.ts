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
      description: 'Descrição de exemplo',
      pages: 251,
      cover: 'https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/2.png',
      index: 1,
    },
  ];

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
});
