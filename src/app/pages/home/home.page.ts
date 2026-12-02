import { Component } from '@angular/core';

import { Livro } from '../../models/livro';
import { LivrosService } from '../../services/livros.service';

/**
 * Página principal da biblioteca.
 *
 * Toda a comunicação com a PotterAPI é delegada ao `LivrosService` e a
 * requisição só é disparada quando o usuário clica no botão **Buscar Livros**.
 */
@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage {
  /** Lista de livros carregada da PotterAPI. */
  public livros: Livro[] = [];

  /** Livro selecionado pelo usuário (fonte de dados do card de detalhes). */
  public livroSelecionado: Livro | null = null;

  /** Indica se existe uma requisição em andamento. */
  public carregando = false;

  /** Mensagem de erro amigável apresentada ao usuário. */
  public erro: string | null = null;

  /** Indica se o usuário já realizou ao menos uma busca. */
  public buscaRealizada = false;

  constructor(private readonly livrosService: LivrosService) {}

  /**
   * Executa a consulta à PotterAPI.
   *
   * Requisições duplicadas são ignoradas enquanto existir uma busca em
   * andamento, evitando chamadas repetidas ao clicar várias vezes.
   */
  public buscarLivros(): void {
    if (this.carregando) {
      return;
    }

    this.carregando = true;
    this.erro = null;
    this.livroSelecionado = null;

    this.livrosService.buscarLivros().subscribe({
      next: (livros: Livro[]) => {
        this.livros = livros;
        this.carregando = false;
        this.buscaRealizada = true;
      },
      error: (erro: Error) => {
        this.livros = [];
        this.erro = erro.message;
        this.carregando = false;
        this.buscaRealizada = true;
      },
    });
  }

  /**
   * Seleciona um livro da listagem e atualiza o card de detalhes.
   *
   * @param livro Livro clicado na listagem.
   */
  public selecionarLivro(livro: Livro): void {
    this.livroSelecionado = livro;
  }
}
