import { Component } from '@angular/core';

import { Livro } from '../../models/livro';
import { LivrosService } from '../../services/livros.service';
import { extrairAno } from '../../pipes/ano-publicacao.pipe';

/**
 * Página principal da biblioteca.
 *
 * Toda a comunicação com a PotterAPI é delegada ao `LivrosService` e a
 * requisição só é disparada quando o usuário clica no botão **Buscar Livros**.
 * A pesquisa de títulos/anos é feita **no cliente**, sobre a lista já
 * carregada, portanto digitar no campo de pesquisa nunca gera uma nova
 * requisição HTTP.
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

  /** Termo digitado no campo de pesquisa (vinculado ao `ion-searchbar`). */
  public termoBusca = '';

  /** Controla se a sinopse é exibida por completo ou resumida. */
  public descricaoExpandida = false;

  /** Quantidade máxima de caracteres da sinopse antes de exibir "Ler mais". */
  public readonly limiteDescricao = 280;

  constructor(private readonly livrosService: LivrosService) {}

  /**
   * Livros que correspondem ao termo digitado na pesquisa.
   *
   * A busca aceita o **título completo**, qualquer **trecho do título** e o
   * **ano de publicação**, ignorando diferenças entre maiúsculas e
   * minúsculas. Quando o campo é esvaziado, todos os livros são devolvidos.
   *
   * O filtro é aplicado sobre `livros` (dados já carregados), portanto
   * nenhuma requisição à API é disparada durante a digitação.
   */
  public get livrosFiltrados(): Livro[] {
    const termo = this.termoBusca.trim().toLowerCase();

    if (!termo) {
      return this.livros;
    }

    return this.livros.filter((livro: Livro) => {
      const titulo = (livro.title ?? '').toLowerCase();
      const tituloOriginal = (livro.originalTitle ?? '').toLowerCase();
      const ano = extrairAno(livro.releaseDate);

      return titulo.includes(termo) || tituloOriginal.includes(termo) || ano.includes(termo);
    });
  }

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
    this.descricaoExpandida = false;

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
    this.descricaoExpandida = false;
  }

  /**
   * Limpa o campo de pesquisa, exibindo novamente todos os livros
   * carregados.
   */
  public limparPesquisa(): void {
    this.termoBusca = '';
  }

  /**
   * Sinopse (campo `description`) do livro selecionado, conforme a PotterAPI.
   *
   * @returns A descrição do livro ou uma string vazia quando indisponível.
   */
  public descricaoDoLivro(): string {
    return (this.livroSelecionado?.description ?? '').trim();
  }

  /**
   * Indica se o livro selecionado possui sinopse disponível.
   */
  public temDescricao(): boolean {
    return this.descricaoDoLivro().length > 0;
  }

  /**
   * Indica se a sinopse é extensa o suficiente para exigir o botão "Ler mais".
   */
  public descricaoLonga(): boolean {
    return this.descricaoDoLivro().length > this.limiteDescricao;
  }

  /**
   * Texto da sinopse efetivamente exibido.
   *
   * Quando a descrição é extensa e o usuário não expandiu o texto, o conteúdo
   * é exibido de forma resumida, com corte em uma palavra completa.
   */
  public descricaoExibida(): string {
    const descricao = this.descricaoDoLivro();

    if (!descricao || this.descricaoExpandida || descricao.length <= this.limiteDescricao) {
      return descricao;
    }

    const trecho = descricao.slice(0, this.limiteDescricao);
    const ultimoEspaco = trecho.lastIndexOf(' ');

    return `${(ultimoEspaco > 0 ? trecho.slice(0, ultimoEspaco) : trecho).trimEnd()}…`;
  }

  /**
   * Alterna a exibição da sinopse entre o texto resumido e o completo.
   */
  public alternarDescricao(): void {
    this.descricaoExpandida = !this.descricaoExpandida;
  }
}
