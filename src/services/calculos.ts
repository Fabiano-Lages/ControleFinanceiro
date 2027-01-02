import { IMovimento } from "../interfaces/IMovimento.ts";
import { IHistoricoPreco } from "../interfaces/IHistoricoPreco.ts";
import { IHistoricoCotacao } from "../interfaces/IHistoricoCotacao.ts";
import { IInvestimento } from "../interfaces/IInvestimento.ts";
import { ISaldoCorretora } from "../interfaces/ISaldoCorretora.ts";
import { IGenerico } from "../interfaces/IGenerico.ts";
import { ITipoInvestimento } from "../interfaces/ITipoInvestimento.ts";
import { IConsumo } from "../interfaces/IConsumo.ts";
import { IConcessionaria } from "../interfaces/IConcessionaria.ts";

export interface IResultadoPosicao {
   quantidade: number;
   custoMedio: number;
   valorInvestido: number;
   valido: boolean;
   mensagemErro: string;
};

export interface IResultadoVariacao {
   diferenca: number;
   percentual: number;
   aporteLiquidoLocal: number;
   quantidadeMovimentada: number;
};

export type ITaxaNaData = Pick<IHistoricoCotacao, 'data' | 'taxa'>;

export interface ICambioNaData {
   data: string;
   cotacao: number;
};

export interface ISaldoAgrupado {
   chave: string;
   idCorretora: number;
   idMoeda: number;
   saldo: number;
};

export interface IPreviaEventoCotas {
   fator: number;
   novaQuantidade: number;
   novoCustoMedio: number;
   valorTotal: number;
};

interface IFaixaTarifa {
   Limite: number;
   Taxa: number;
}

interface IConfigTarifa {
   Adicional: number;
   Tabela: IFaixaTarifa[];
}

export const arredondar = (valor: number, casas: number = 2): number => {
   const fator = Math.pow(10, casas);
   const resultado = Math.round((valor + Number.EPSILON) * fator) / fator;
   return resultado;
};

export const ehMoedaReal = (nomeMoeda: string): boolean => {
   const normalizado = nomeMoeda.trim().toLowerCase();
   const resultado = normalizado.indexOf('real') > -1 || normalizado.indexOf('reais') > -1 || normalizado.indexOf('brl') > -1 || normalizado.indexOf('r$') > -1;
   return resultado;
};

export const obterDataHoje = (): string => {
   const agora = new Date();
   const ano = agora.getFullYear();
   const mes = String(agora.getMonth() + 1).padStart(2, '0');
   const dia = String(agora.getDate()).padStart(2, '0');
   const resultado = `${ano}-${mes}-${dia}`;
   return resultado;
};

export const formatarDataBR = (dataIso: string): string => {
   let resultado = dataIso;
   if (dataIso && dataIso.includes('-')) {
      try {
         dataIso += dataIso.length == 10 ? "T00:00:00": "";
         resultado = new Date(dataIso).toLocaleDateString('pt-BR');
      } catch (error) {
         console.log(error);
         const partes = dataIso.split('-');
         if (partes.length === 3) {
            const ano = partes[0];
            const mes = partes[1];
            const dia = partes[2].substring(0, 2);
            resultado = `${dia}/${mes}/${ano}`;
         }
      }        
   }

   return resultado;
};

export const formatarNumero = (valor: number, casas: number = 2): string => {
   const numeroSeguro = Number.isFinite(valor) ? valor : 0;
   const resultado = numeroSeguro.toLocaleString('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas
   });
   return resultado;
};

export const formatarPercentual = (valor: number): string => {
   const resultado = `${formatarNumero(valor, 2)}%`;
   return resultado;
};

export const ordenarPorDataAsc = <T extends { data: string; id: number }>(lista: T[]): T[] => {
   const copia = [...lista];
   copia.sort((a, b) => {
      let comp = a.data.localeCompare(b.data);
      if (comp === 0) {
         comp = (a.id || 0) - (b.id || 0);
      }
      return comp;
   });
   return copia;
};

const dataEMenor = (data1: string, data2: string) : boolean => {
   const datai = new Date(data1);
   const dataf = new Date(data2);

   return(datai.getTime() < dataf.getTime());
};

export const ultimoPrecoInvestimento = (lista : IHistoricoPreco[], idInvestimento: number) : IHistoricoPreco | undefined => {
   return(
      lista.reduce<IHistoricoPreco | undefined>((maisRecente, atual) => {
         let retorno = maisRecente;
         if (atual.idInvestimento === idInvestimento)  {
            if (!maisRecente) {
               retorno = atual;
            } else {
               const ehMaisRecente = atual.data > maisRecente.data ||
                                    (atual.data === maisRecente.data && atual.id > maisRecente.id);
      
               retorno = ehMaisRecente ? atual : maisRecente;
            }
         }         

         return(retorno);
      }, undefined)
   );
};

export const calcularPosicaoPorMovimentos = (movimentos: IMovimento[], tipoInvestimento? : ITipoInvestimento, ultimoPreco? : IHistoricoPreco): IResultadoPosicao => {
   const ordenados = ordenarPorDataAsc(movimentos);
   let quantidade = 0;
   let valorInvestido = 0;
   let custoMedio = 0;
   let valido = true;
   let mensagemErro = '';

   for (const mov of ordenados) {
      if(tipoInvestimento && tipoInvestimento.controlePorCota) { 
         if (mov.tipo === 'C') {
            quantidade = arredondar(quantidade + mov.quantidade, 6);
            valorInvestido = arredondar(valorInvestido + mov.total, 2);
            custoMedio = quantidade > 0 ? arredondar(valorInvestido / quantidade, 6) : 0;
         } else if (mov.tipo === 'D' || mov.tipo === 'G') {
            const fator = (mov.proporcaoPara && mov.proporcaoDe && mov.proporcaoDe > 0)
               ? mov.proporcaoPara / mov.proporcaoDe
               : 1;
            if (fator > 0 && quantidade > 0) {
               quantidade = arredondar(quantidade * fator, 6);
               custoMedio = quantidade > 0 ? arredondar(valorInvestido / quantidade, 6) : 0;
            }
         } else {
            if (mov.quantidade - quantidade > 0.000001) {
               valido = false;
               mensagemErro = `Quantidade vendida (${formatarNumero(mov.quantidade, 4)}) excede o saldo disponível (${formatarNumero(quantidade, 4)}) na data ${formatarDataBR(mov.data)}.`;
               break;
            }
            quantidade = arredondar(quantidade - mov.quantidade, 6);

            if (quantidade <= 0.000001) {
               quantidade = 0;
               valorInvestido = 0;
               custoMedio = 0;
            } else {
               valorInvestido = arredondar(quantidade * custoMedio, 2);
            }
         }
      } else {
         quantidade = 1;

         if(!ultimoPreco || dataEMenor(ultimoPreco.data, mov.data)) {
            if (mov.tipo === 'C') {
               valorInvestido = arredondar(valorInvestido + mov.total, 2);
            } else {
               valorInvestido = arredondar(valorInvestido - mov.total, 2);
            }
         } else {
            valorInvestido = ultimoPreco.valorAtual;
         }
      }
      
      custoMedio = quantidade > 0 ? arredondar(valorInvestido / quantidade, 6) : valorInvestido;
   }

   const resultado: IResultadoPosicao = {
      quantidade,
      custoMedio,
      valorInvestido,
      valido,
      mensagemErro
   };

   return resultado;
};

export const obterTaxaNaData = (
   data: string,
   cotacoes: ITaxaNaData[],
   taxaFallback: number
): number => {
   const fallback = taxaFallback > 0 ? taxaFallback : 1;
   const anteriores = cotacoes
      .filter((c) => c.taxa > 0 && c.data <= data)
      .sort((a, b) => a.data.localeCompare(b.data));
   const taxa = anteriores.length > 0 ? anteriores[anteriores.length - 1].taxa : fallback;
   return taxa;
};

export const calcularVariacaoPeriodo = (
   valorAtualReal: number,
   historicoAnterior: IHistoricoPreco | undefined,
   movimentosInvestimento: IMovimento[],
   dataReferencia: string,
   cotacoes: ITaxaNaData[],
   taxaFallback: number,
   cambios: ICambioNaData[] = []
): IResultadoVariacao => {
   const dataInicial = historicoAnterior ? historicoAnterior.data : '';
   let quantidadeMovimentada = 0;
   let aporteLiquidoLocal = 0;
   let aporteReal = 0;

   for (const mov of movimentosInvestimento) {
      const dentroInicio = dataInicial === '' ? true : mov.data > dataInicial;
      const dentroFim = mov.data <= dataReferencia;
      if (dentroInicio && dentroFim) {
         const cambiosDia = cambios.filter((c) => c.data === mov.data && c.cotacao > 0);
         const cambioDia = cambiosDia.length > 0 ? cambiosDia[cambiosDia.length - 1] : undefined;
         const taxaMovimento = cambioDia ? cambioDia.cotacao : obterTaxaNaData(mov.data, cotacoes, taxaFallback);
         const totalReal = arredondar(mov.total * taxaMovimento, 2);
         const sinal = mov.tipo === 'C' ? 1 : -1;

         quantidadeMovimentada = arredondar(quantidadeMovimentada + (sinal * mov.quantidade), 6);
         aporteLiquidoLocal = arredondar(aporteLiquidoLocal + (sinal * mov.total), 2);
         aporteReal = arredondar(aporteReal + (sinal * totalReal), 2);
      }
   }

   const valorAnteriorReal = historicoAnterior ? historicoAnterior.valorAtual : 0;
   const baseCalculo = arredondar(valorAnteriorReal + aporteReal, 2);
   const diferenca = arredondar(valorAtualReal - baseCalculo, 2);
   const percentual = baseCalculo > 0 ? arredondar((diferenca / baseCalculo) * 100, 2) : 0;

   const resultado: IResultadoVariacao = {
      diferenca,
      percentual,
      aporteLiquidoLocal,
      quantidadeMovimentada
   };

   return resultado;
};

export const calcularSaldosAgrupados = (lancamentos: ISaldoCorretora[]): ISaldoAgrupado[] => {
   const mapa = new Map<string, ISaldoAgrupado>();

   for (const item of lancamentos) {
      const chave = `${item.idCorretora}-${item.idMoeda}`;
      const existente = mapa.get(chave);
      if (existente) {
         existente.saldo = arredondar(existente.saldo + item.valor, 2);
      } else {
         mapa.set(chave, {
            chave,
            idCorretora: item.idCorretora,
            idMoeda: item.idMoeda,
            saldo: arredondar(item.valor, 2)
         });
      }
   }

   const resultado = Array.from(mapa.values());
   return resultado;
};

export const calcularPreviaEventoCotas = (
   quantidadeAtual: number,
   custoMedioAtual: number,
   de: number,
   para: number
): IPreviaEventoCotas => {
   const fator = de > 0 && para > 0 ? para / de : 0;
   const novaQuantidade = fator > 0 ? arredondar(quantidadeAtual * fator, 6) : 0;
   const valorBase = arredondar(quantidadeAtual * custoMedioAtual, 2);
   const novoCustoMedio = novaQuantidade > 0 ? arredondar(valorBase / novaQuantidade, 6) : 0;
   const valorTotal = arredondar(novaQuantidade * novoCustoMedio, 2);

   const resultado: IPreviaEventoCotas = {
      fator,
      novaQuantidade,
      novoCustoMedio,
      valorTotal
   };

   return resultado;
};

export const obterTaxaMoedaAtual = (
   idMoeda: number,
   moedas: IGenerico[],
   historicoCotacoes: IHistoricoCotacao[],
   investimentos: IInvestimento[]
): number => {
   let taxa = 1;
   const moeda = moedas.find((m) => m.id === idMoeda);
   if (moeda && !ehMoedaReal(moeda.nome)) {
      const cotacoes = ordenarPorDataAsc(
         historicoCotacoes.filter((c) => c.idMoeda === idMoeda)
      );
      if (cotacoes.length > 0 && cotacoes[cotacoes.length - 1].taxa > 0) {
         taxa = cotacoes[cotacoes.length - 1].taxa;
      } else {
         const inv = investimentos.find((i) => i.idMoeda === idMoeda && i.taxa > 0);
         if (inv) {
            taxa = inv.taxa;
         }
      }
   }
   return taxa;
};

const MS_POR_DIA = 1000 * 60 * 60 * 24;

export const diasEntreDatas = (dataInicio: string | Date, dataFim: string | Date) : number => {
   const inicio = dataInicio instanceof Date ? dataInicio : new Date(`${dataInicio}T00:00:00`);
   const fim = dataFim instanceof Date ? dataFim : new Date(`${dataFim}T00:00:00`);

   const utcInicio = Date.UTC(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
   const utcFim = Date.UTC(fim.getFullYear(), fim.getMonth(), fim.getDate());

   return Math.round((utcFim - utcInicio) / MS_POR_DIA);
};

export const calculaValorUnitario = (consumo : number, regra: string) : number => {
   let retorno : number = 0;

   if (regra && regra.trim() !== "") {
      try {
         const regraCalculo = JSON.parse(regra);

         if (regraCalculo && typeof regraCalculo.Valor === "number") {
            retorno = regraCalculo.Valor;
         } else if (regraCalculo &&  typeof regraCalculo.ValorFixo === "number") {
            retorno = consumo > 0 ? regraCalculo.ValorFixo / consumo : 0;
         } else if (regraCalculo && Array.isArray(regraCalculo.Tabela)) {
            retorno = calcularConsumoDiario(consumo, regraCalculo as IConfigTarifa);
         }
         retorno = arredondar(retorno, 4);
      } catch {
         // Mantém retorno = 0 caso a string JSON esteja malformada
      }
   }

   return(retorno);
};

export function calcularConsumoDiario(consumo: number, config: IConfigTarifa): number {
   let resultado = 0;

   if (consumo > 0 && config.Tabela.length > 0) {
      let totalRateado = 0;
      let limiteAnterior = 0;

      for (const faixa of config.Tabela) {
         const qtdNaFaixa = Math.max(0, Math.min(consumo, faixa.Limite) - limiteAnterior);
         totalRateado += qtdNaFaixa * faixa.Taxa;
         limiteAnterior = faixa.Limite;
      }

      resultado = (totalRateado / consumo) + config.Adicional;
   }

   return resultado;
}

export const calculaConsumo = (concessionaria: IConcessionaria, consumo: IConsumo) : void => {
   consumo.consumo = consumo.leitura - consumo.inicio;

   consumo.dias = diasEntreDatas(consumo.anterior, consumo.data);
   consumo.diasFaltante = diasEntreDatas(consumo.data, consumo.proxima);

   consumo.taxaDiaria = consumo.consumo / consumo.dias;
   consumo.consumoPrevisto = consumo.diasFaltante * consumo.taxaDiaria;
   if(consumo.consumoPrevisto + consumo.consumo < consumo.minimo) {
      consumo.consumoPrevisto = consumo.minimo - consumo.consumo;
   }

   consumo.totalEstimado = consumo.consumo + consumo.consumoPrevisto;
   consumo.valorUnitario = calculaValorUnitario(consumo.totalEstimado, concessionaria.regraDePreco);

   consumo.total = consumo.totalEstimado * consumo.valorUnitario - (consumo.desconto ?? 0);
};