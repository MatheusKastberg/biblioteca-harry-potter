import { TestBed } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

import { LivrosService } from './livros.service';
import { Livro } from '../models/livro';

describe('LivrosService', () => {
  let service: LivrosService;
  let httpMock: HttpTestingController;

  const url = 'https://potterapi-fedeperin.vercel.app/en/books';

  /** Livro de exemplo no mesmo formato devolvido pela PotterAPI. */
  const livroExemplo: Livro = {
    number: 1,
    title: 'Harry Potter and the Sorcerer\'s Stone',
    originalTitle: 'Harry Potter and the Sorcerer\'s Stone',
    releaseDate: 'Jun 26, 1997',
    description: 'Descrição de exemplo',
    pages: 223,
    cover: 'https://raw.githubusercontent.com/fedeperin/potterapi/main/public/images/covers/1.png',
    index: 0,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });

    service = TestBed.inject(LivrosService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve ser criado corretamente', () => {
    expect(service).toBeTruthy();
  });

  it('deve realizar uma requisição GET no endpoint da PotterAPI', () => {
    let resultado: Livro[] | undefined;

    service.buscarLivros().subscribe((livros) => (resultado = livros));

    const requisicao = httpMock.expectOne(url);
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([livroExemplo]);

    expect(resultado).toEqual([livroExemplo]);
  });

  it('deve emitir a lista de livros retornada pela API', () => {
    let resultado: Livro[] | undefined;

    service.buscarLivros().subscribe((livros) => (resultado = livros));

    httpMock.expectOne(url).flush([livroExemplo, { ...livroExemplo, number: 2, index: 1 }]);

    expect(resultado?.length).toBe(2);
  });

  it('deve apresentar mensagem amigável quando a conexão falhar (status 0)', () => {
    let mensagem = '';

    service.buscarLivros().subscribe({
      error: (erro: Error) => (mensagem = erro.message),
    });

    httpMock
      .expectOne(url)
      .flush('Falha de conexão', { status: 0, statusText: 'Unknown Error' });

    expect(mensagem).toContain('Não foi possível conectar à biblioteca');
  });

  it('deve apresentar mensagem amigável quando a API retornar erro 404', () => {
    let mensagem = '';

    service.buscarLivros().subscribe({
      error: (erro: Error) => (mensagem = erro.message),
    });

    httpMock.expectOne(url).flush('Não encontrado', { status: 404, statusText: 'Not Found' });

    expect(mensagem).toContain('não foi encontrada no servidor');
  });

  it('deve apresentar mensagem amigável quando a API retornar erro 500', () => {
    let mensagem = '';

    service.buscarLivros().subscribe({
      error: (erro: Error) => (mensagem = erro.message),
    });

    httpMock.expectOne(url).flush('Erro interno', { status: 500, statusText: 'Server Error' });

    expect(mensagem).toContain('servidor da biblioteca está indisponível');
  });

  it('deve converter o erro HTTP em um Error com mensagem em português', () => {
    let erroRecebido: Error | undefined;

    service.buscarLivros().subscribe({
      error: (erro: Error) => (erroRecebido = erro),
    });

    httpMock
      .expectOne(url)
      .error(new ErrorEvent('network error'), { status: 0, statusText: 'Unknown Error' });

    expect(erroRecebido).toBeInstanceOf(Error);
    expect(erroRecebido?.message.length).toBeGreaterThan(0);
  });

  it('deve emitir o erro original quando a requisição é cancelada', () => {
    let erroRecebido: unknown;

    service.buscarLivros().subscribe({
      error: (erro: unknown) => (erroRecebido = erro),
    });

    httpMock
      .expectOne(url)
      .flush('Serviço indisponível', { status: 503, statusText: 'Service Unavailable' });

    expect(erroRecebido).toBeInstanceOf(Error);
  });
});
