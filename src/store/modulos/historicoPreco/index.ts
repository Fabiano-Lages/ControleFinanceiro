import { Module } from "vuex";
import { IHistoricoPreco } from "../../../interfaces/IHistoricoPreco.ts";
import { IHistoricoCotacao } from "../../../interfaces/IHistoricoCotacao.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoHistoricoPreco, acaoInvestimento, acaoMovimento } from "../../actions.ts";
import { mutacaoHistoricoPreco } from "../../mutations.ts";
import { arredondar, calcularVariacaoPeriodo, ordenarPorDataAsc } from "../../../services/calculos.ts";
import { IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoHistoricoPreco {
   historicoPrecos: IHistoricoPreco[];
   historicoCotacoes: IHistoricoCotacao[];
}

export interface ICotacaoLoteItem {
   idMoeda: number;
   taxa: number;
}

export interface IPrecoLoteItem {
   idInvestimento: number;
   idMoeda: number;
   valorUnitarioLocal: number;
}

export interface IDadosAtualizacaoLote {
   data: string;
   cotacoesMoedas: ICotacaoLoteItem[];
   itens: IPrecoLoteItem[];
}

const tabelaPreco = "historicoPreco";
const tabelaCotacao = "historicoCotacao";

export const historicoPreco: Module<IEstadoHistoricoPreco, IEstado> = {
   state: () => ({
      historicoPrecos: [],
      historicoCotacoes: []
   }),
   mutations: {
      [mutacaoHistoricoPreco.LISTA_PRECOS](state, lista: IHistoricoPreco[]) {
         state.historicoPrecos = ordenarPorDataAsc(lista);
      },
      [mutacaoHistoricoPreco.LISTA_COTACOES](state, lista: IHistoricoCotacao[]) {
         state.historicoCotacoes = ordenarPorDataAsc(lista);
      },
      [mutacaoHistoricoPreco.SALVA_PRECO](state, registro: IHistoricoPreco) {
         const index = state.historicoPrecos.findIndex((item) => item.id === registro.id);
         if (index !== -1) {
            state.historicoPrecos[index] = registro;
         } else {
            state.historicoPrecos.push(registro);
         }
         state.historicoPrecos = ordenarPorDataAsc(state.historicoPrecos);
      },
      [mutacaoHistoricoPreco.SALVA_COTACAO](state, registro: IHistoricoCotacao) {
         const index = state.historicoCotacoes.findIndex((item) => item.id === registro.id);
         if (index !== -1) {
            state.historicoCotacoes[index] = registro;
         } else {
            state.historicoCotacoes.push(registro);
         }
         state.historicoCotacoes = ordenarPorDataAsc(state.historicoCotacoes);
      }
   },
   actions: {
      async [acaoHistoricoPreco.LISTA](context): Promise<void> {
         const precos = (await banco.listaRegistros(tabelaPreco)) as IHistoricoPreco[];
         const cotacoes = (await banco.listaRegistros(tabelaCotacao)) as IHistoricoCotacao[];
         context.commit(mutacaoHistoricoPreco.LISTA_PRECOS, precos);
         context.commit(mutacaoHistoricoPreco.LISTA_COTACOES, cotacoes);
      },
      async [acaoHistoricoPreco.ATUALIZAR_LOTE](context, dados: IDadosAtualizacaoLote): Promise<IResultadoExclusao> {
         let resultado: IResultadoExclusao = { sucesso: false };

         try {
            if (!context.state.historicoPrecos.length && !context.state.historicoCotacoes.length) {
               await context.dispatch(acaoHistoricoPreco.LISTA);
            }
            if (!context.rootState.movimento.movimentos.length) {
               await context.dispatch(acaoMovimento.LISTA);
            }

            const mapaTaxas = new Map<number, number>();
            for (const cotacao of dados.cotacoesMoedas) {
               const taxaSegura = cotacao.taxa > 0 ? arredondar(cotacao.taxa, 4) : 1;
               mapaTaxas.set(cotacao.idMoeda, taxaSegura);

               const existente = context.state.historicoCotacoes.find(
                  (c) => c.data === dados.data && c.idMoeda === cotacao.idMoeda
               );
               if (existente) {
                  const atualizado: IHistoricoCotacao = { ...existente, taxa: taxaSegura };
                  await banco.updateData(tabelaCotacao, atualizado.id, atualizado);
                  context.commit(mutacaoHistoricoPreco.SALVA_COTACAO, atualizado);
               } else {
                  const novo: Omit<IHistoricoCotacao, 'id'> = {
                     data: dados.data,
                     idMoeda: cotacao.idMoeda,
                     taxa: taxaSegura
                  };
                  const id = await banco.addData(tabelaCotacao, novo);
                  context.commit(mutacaoHistoricoPreco.SALVA_COTACAO, { ...novo, id });
               }
            }

            for (const item of dados.itens) {
               const inv = context.rootState.investimento.investimentos.find(
                  (i) => i.id === item.idInvestimento
               );
               if (inv) {
                  const taxa = mapaTaxas.get(inv.idMoeda) ?? (inv.taxa > 0 ? inv.taxa : 1);
                  const valorUnitarioLocal = arredondar(item.valorUnitarioLocal, 4);
                  const valorAtualLocal = arredondar(inv.quantidade * valorUnitarioLocal, 2);
                  const valorUnitario = arredondar(valorUnitarioLocal * taxa, 4);
                  const valorAtual = arredondar(valorAtualLocal * taxa, 2);

                  const anteriores = context.state.historicoPrecos.filter(
                     (h) => h.idInvestimento === inv.id && h.data < dados.data
                  );
                  const anterior = anteriores.length > 0 ? anteriores[anteriores.length - 1] : undefined;
                  const movimentosInv = context.rootState.movimento.movimentos.filter(
                     (m) => m.idInvestimento === inv.id
                  );

                  const cotacoesMoeda = context.state.historicoCotacoes
                     .filter((c) => c.idMoeda === inv.idMoeda)
                     .map((c) => ({ data: c.data, taxa: c.taxa }));

                  const variacao = calcularVariacaoPeriodo(
                     valorAtual,
                     anterior,
                     movimentosInv,
                     dados.data,
                     cotacoesMoeda,
                     taxa
                  );

                  const precoExistente = context.state.historicoPrecos.find(
                     (h) => h.idInvestimento === inv.id && h.data === dados.data
                  );

                  if (precoExistente) {
                     const atualizado: IHistoricoPreco = {
                        ...precoExistente,
                        quantidade: inv.quantidade,
                        valorUnitarioLocal,
                        valorAtualLocal,
                        taxa,
                        valorUnitario,
                        valorAtual,
                        diferenca: variacao.diferenca,
                        percentual: variacao.percentual
                     };
                     await banco.updateData(tabelaPreco, atualizado.id, atualizado);
                     context.commit(mutacaoHistoricoPreco.SALVA_PRECO, atualizado);
                  } else {
                     const novo: Omit<IHistoricoPreco, 'id'> = {
                        idInvestimento: inv.id,
                        data: dados.data,
                        quantidade: inv.quantidade,
                        valorUnitarioLocal,
                        valorAtualLocal,
                        taxa,
                        valorUnitario,
                        valorAtual,
                        diferenca: variacao.diferenca,
                        percentual: variacao.percentual
                     };
                     const id = await banco.addData(tabelaPreco, novo);
                     context.commit(mutacaoHistoricoPreco.SALVA_PRECO, { ...novo, id });
                  }

                  await context.dispatch(acaoInvestimento.ALTERA, {
                     ...inv,
                     valorUnitarioLocal,
                     valorLocal: valorAtualLocal,
                     taxa,
                     valorReal: valorAtual
                  });
               }
            }

            resultado = { sucesso: true };
         } catch (error) {
            console.error("Erro ao atualizar cotações em lote: ", error);
            resultado = {
               sucesso: false,
               bloqueado: false,
               mensagem: "Ocorreu um erro ao atualizar as cotações em lote."
            };
         }

         return resultado;
      }
   }
};
