/**
 * Modelo que representa um livro retornado pela PotterAPI.
 *
 * A interface espelha o formato JSON devolvido pelo endpoint
 * `https://potterapi-fedeperin.vercel.app/en/books`, mantendo os campos
 * originais da API para que nenhum dado seja inventado no código.
 */
export interface Livro {
  /** Número do livro na coleção (1 a 7 na API original). */
  number: number;
  /** Título completo do livro. */
  title: string;
  /** Título original do livro. */
  originalTitle: string;
  /** Data de publicação no formato textual devolvido pela API (ex.: `Jun 26, 1997`). */
  releaseDate: string;
  /** Descrição da história. */
  description: string;
  /** Quantidade de páginas. */
  pages: number;
  /** URL pública da capa do livro. */
  cover: string;
  /** Índice do livro dentro do array retornado pela API. */
  index: number;
}
