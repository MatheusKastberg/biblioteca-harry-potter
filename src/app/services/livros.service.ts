import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { Livro } from '../models/livro';

/**
 * Serviço responsável por toda a comunicação com a PotterAPI.
 *
 * A camada de acesso a dados fica isolada aqui para que as páginas
 * não precisem conhecer URLs, cabeçalhos ou detalhes de tratamento
 * de erro do protocolo HTTP.
 */
@Injectable({
  providedIn: 'root',
})
export class LivrosService {
  /** Endpoint público da PotterAPI utilizado pela aplicação. */
  private readonly apiUrl = 'https://potterapi-fedeperin.vercel.app/en/books';

  constructor(private readonly http: HttpClient) {}

  /**
   * Busca a lista completa de livros na PotterAPI.
   *
   * @returns `Observable` que emite o array de livros retornado pela API.
   */
  public buscarLivros(): Observable<Livro[]> {
    return this.http.get<Livro[]>(this.apiUrl).pipe(
      catchError((erro: HttpErrorResponse) => {
        return throwError(() => new Error(this.tratarMensagemDeErro(erro)));
      }),
    );
  }

  /**
   * Converte um erro HTTP em uma mensagem amigável em português.
   *
   * @param erro `HttpErrorResponse` devolvido pelo `HttpClient`.
   * @returns Mensagem em português pronta para exibição na tela.
   */
  private tratarMensagemDeErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Não foi possível conectar à biblioteca. Verifique sua conexão com a internet e tente novamente.';
    }

    if (erro.status === 404) {
      return 'A coleção de livros não foi encontrada no servidor da biblioteca.';
    }

    if (erro.status >= 500) {
      return 'O servidor da biblioteca está indisponível no momento. Tente novamente em instantes.';
    }

    return 'Não foi possível carregar os livros agora. Tente novamente em instantes.';
  }
}
