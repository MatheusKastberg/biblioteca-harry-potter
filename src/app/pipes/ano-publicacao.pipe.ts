import { Injectable, Pipe, PipeTransform } from '@angular/core';

/**
 * Padrão que identifica um ano de 4 dígitos (faixa 1900–2099).
 *
 * Declarado no escopo do módulo (sem a flag `g`) para que o método `exec`
 * nãoSofra com o estado de `lastIndex` entre chamadas.
 */
const PADRAO_ANO = /\b(19|20)\d{2}\b/;

/**
 * Extrai o **ano de publicação** a partir do campo `releaseDate` devolvido
 * pela PotterAPI.
 *
 * A PotterAPI devolve datas no formato textual (`Jun 26, 1997`), mas a
 * implementação aceita também formatos ISO (`1997-06-26`) e numéricos
 * (`26/06/1997`), garantindo que o ano seja identificado em qualquer
 * variação encontrada na coleção.
 *
 * Esta função é a implementação de referência do recurso — o pipe e a
 * página de pesquisa consomem a mesma lógica, evitando duplicação.
 *
 * @param releaseDate Texto da data de publicação retornado pela API.
 * @returns O ano de publicação ou uma string vazia quando não for possível extraí-lo.
 */
export function extrairAno(releaseDate: string | null | undefined): string {
  if (!releaseDate) {
    return '';
  }

  const data = String(releaseDate).trim();
  const correspondencia = PADRAO_ANO.exec(data);

  if (correspondencia) {
    return correspondencia[0];
  }

  const dataConvertida = new Date(data);

  if (!isNaN(dataConvertida.getTime())) {
    return String(dataConvertida.getFullYear());
  }

  return '';
}

/**
 * Pipe responsável por extrair o **ano de publicação** a partir do campo
 * `releaseDate` devolvido pela PotterAPI.
 */
@Pipe({
  name: 'anoPublicacao',
  standalone: false,
})
export class AnoPublicacaoPipe implements PipeTransform {
  /**
   * @param releaseDate Texto da data de publicação retornado pela API.
   * @returns O ano de publicação ou uma string vazia quando não for possível extraí-lo.
   */
  public transform(releaseDate: string | null | undefined): string {
    return extrairAno(releaseDate);
  }
}
