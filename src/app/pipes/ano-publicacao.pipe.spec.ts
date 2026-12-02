import { AnoPublicacaoPipe, extrairAno } from './ano-publicacao.pipe';

describe('AnoPublicacaoPipe', () => {
  let pipe: AnoPublicacaoPipe;

  beforeEach(() => {
    pipe = new AnoPublicacaoPipe();
  });

  it('deve ser criado corretamente', () => {
    expect(pipe).toBeTruthy();
  });

  it('deve extrair o ano das datas no formato da PotterAPI', () => {
    expect(pipe.transform('Jun 26, 1997')).toBe('1997');
    expect(pipe.transform('Jul 2, 1998')).toBe('1998');
    expect(pipe.transform('Jul 8, 1999')).toBe('1999');
    expect(pipe.transform('Jul 8, 2000')).toBe('2000');
    expect(pipe.transform('Jun 21, 2003')).toBe('2003');
    expect(pipe.transform('Jul 16, 2005')).toBe('2005');
    expect(pipe.transform('Jul 21, 2007')).toBe('2007');
    expect(pipe.transform('Jul 30, 2016')).toBe('2016');
  });

  it('deve extrair o ano de datas em formato ISO', () => {
    expect(pipe.transform('1997-06-26T00:00:00.000Z')).toBe('1997');
    expect(pipe.transform('2016-07-30')).toBe('2016');
  });

  it('deve extrair o ano de datas em formato numérico', () => {
    expect(pipe.transform('26/06/1997')).toBe('1997');
  });

  it('deve retornar string vazia quando a data for inexistente', () => {
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform('sem data')).toBe('');
  });

  it('deve expor a mesma lógica de extração na função extrairAno', () => {
    expect(extrairAno('Jun 26, 1997')).toBe('1997');
    expect(extrairAno('2016-07-30')).toBe('2016');
    expect(extrairAno('26/06/1997')).toBe('1997');
    expect(extrairAno('')).toBe('');
    expect(extrairAno(null)).toBe('');
    expect(extrairAno(undefined)).toBe('');
  });
});
