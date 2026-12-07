import { Module } from "vuex";
import { IMovimento } from "../../../interfaces/IMovimento.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoInvestimento, acaoMovimento, acaoSaldoCorretora } from "../../actions.ts";
import { mutacaoMovimento } from "../../mutations.ts";
import { IResultadoExclusao } from "../../../services/funcoes.ts";
import { arredondar, calcularPosicaoPorMovimentos, ordenarPorDataAsc } from "../../../services/calculos.ts";
import { ISaldoCorretora } from "../../../interfaces/ISaldoCorretora.ts";

export interface IEstadoMovimento {
   movimentos: IMovimento[];
}

export interface IDadosNovoMovimento {
   movimento: Omit<IMovimento, 'id'>;
   nomePapel: string;
}

const tabela = "movimento";

export const movimento: Module<IEstadoMovimento, IEstado> = {
   state: () => ({
      movimentos: []
   }),
   mutations: {
      [mutacaoMovimento.LISTA](state, lista: IMovimento[]) {
         state.movimentos = ordenarPorDataAsc(lista);
      },
      [mutacaoMovimento.ADICIONA](state, novoMovimento: IMovimento) {
         state.movimentos.push(novoMovimento);
         state.movimentos = ordenarPorDataAsc(state.movimentos);
      },
      [mutacaoMovimento.EXCLUI](state, id: number) {
         const index = state.movimentos.findIndex((item) => item.id === id);
         if (index !== -1) {
            state.movimentos.splice(index, 1);
         }
      }
   },
   actions: {
      async [acaoMovimento.LISTA](context): Promise<void> {
         const lista = (await banco.listaRegistros(tabela)) as IMovimento[];
         context.commit(mutacaoMovimento.LISTA, lista);
      },
      async [acaoMovimento.ADICIONA](context, payload: IDadosNovoMovimento): Promise<IResultadoExclusao> {
         let resultado: IResultadoExclusao = { sucesso: false };

         try {
            if (!context.state.movimentos.length) {
               await context.dispatch(acaoMovimento.LISTA);
            }

            const movsInvestimento = context.state.movimentos.filter(
               (m) => m.idInvestimento === payload.movimento.idInvestimento
            );
            const movSimulado: IMovimento = { ...payload.movimento, id: Number.MAX_SAFE_INTEGER };
            const posicao = calcularPosicaoPorMovimentos([...movsInvestimento, movSimulado]);

            if (!posicao.valido) {
               resultado = {
                  sucesso: false,
                  bloqueado: true,
                  mensagem: posicao.mensagemErro
               };
            } else {
               const novoMovimento = { ...payload.movimento } as IMovimento;
               const idMovimento = await banco.addData(tabela, novoMovimento);
               novoMovimento.id = idMovimento;
               context.commit(mutacaoMovimento.ADICIONA, novoMovimento);

               const inv = context.rootState.investimento.investimentos.find(
                  (item) => item.id === novoMovimento.idInvestimento
               );
               if (inv) {
                  const vlUnit = inv.valorUnitarioLocal > 0 ? inv.valorUnitarioLocal : novoMovimento.valor;
                  const tipoPapel = context.rootState.tipoInvestimento.tipoInvestimentos.find(
                     (item) => item.id === inv.idTipoInvestimento
                  );
                  const vlUtilizado = () : number => {
                     let retorno : number = posicao.valorInvestido;
                     if(tipoPapel?.controlePorCota) {
                        retorno = posicao.quantidade * vlUnit;
                     } else {
                        posicao.quantidade = posicao.valorInvestido != 0 ? 1 : 0;
                        posicao.custoMedio = posicao.valorInvestido;
                     }
                     return(retorno);
                  };

                  const valorLocal = arredondar(vlUtilizado(), 2);
                  const taxa = inv.taxa > 0 ? inv.taxa : 1;
                  const valorReal = arredondar(valorLocal * taxa, 2);

                  await context.dispatch(acaoInvestimento.ALTERA, {
                     ...inv,
                     quantidade: posicao.quantidade,
                     custoMedio: posicao.custoMedio,
                     valorInvestido: posicao.valorInvestido,
                     valorUnitarioLocal: tipoPapel?.controlePorCota ? vlUnit : posicao.valorInvestido,
                     valorLocal,
                     taxa,
                     valorReal
                  });

                  const lancamentoSaldo: Omit<ISaldoCorretora, 'id'> = {
                     idCorretora: inv.idCorretora,
                     idMoeda: inv.idMoeda,
                     data: novoMovimento.data,
                     tipo: novoMovimento.tipo === 'C' ? 'COMPRA' : 'VENDA',
                     valor: novoMovimento.tipo === 'C' ? -novoMovimento.total : novoMovimento.total,
                     descricao: `${novoMovimento.tipo === 'C' ? 'Compra' : 'Venda'} de ${payload.nomePapel}`,
                     idInvestimento: inv.id,
                     idMovimento: novoMovimento.id
                  };
                  await context.dispatch(acaoSaldoCorretora.ADICIONA, lancamentoSaldo);
               }

               resultado = { sucesso: true };
            }
         } catch (error) {
            console.error("Erro ao adicionar movimentação: ", error);
            resultado = {
               sucesso: false,
               bloqueado: false,
               mensagem: "Ocorreu um erro ao registrar a movimentação."
            };
         }

         return resultado;
      },
      async [acaoMovimento.EXCLUI](context, movExcluir: IMovimento): Promise<IResultadoExclusao> {
         let resultado: IResultadoExclusao = { sucesso: false };

         try {
            const restantes = context.state.movimentos.filter(
               (m) => m.idInvestimento === movExcluir.idInvestimento && m.id !== movExcluir.id
            );
            const posicao = calcularPosicaoPorMovimentos(restantes);

            if (!posicao.valido) {
               resultado = {
                  sucesso: false,
                  bloqueado: true,
                  mensagem: `Não é possível excluir esta compra porque há vendas posteriores que dependeriam dela. (${posicao.mensagemErro})`
               };
            } else {
               await banco.deleteData(tabela, movExcluir.id);
               context.commit(mutacaoMovimento.EXCLUI, movExcluir.id);
               await context.dispatch(acaoSaldoCorretora.EXCLUI_POR_MOVIMENTO, movExcluir.id);

               const inv = context.rootState.investimento.investimentos.find(
                  (item) => item.id === movExcluir.idInvestimento
               );
               if (inv) {
                  const vlUtilizado = () : number => {
                     let retorno : number = posicao.valorInvestido;
                     const tipoPapel = context.rootState.tipoInvestimento.tipoInvestimentos.find(
                        (item) => item.id === inv.idTipoInvestimento
                     );
                     
                     if(tipoPapel?.controlePorCota) {
                        retorno = posicao.quantidade * vlUnit;
                     } else {
                        posicao.quantidade = posicao.valorInvestido != 0 ? 1 : 0;
                        posicao.custoMedio = posicao.valorInvestido;
                     }
                     return(retorno);
                  };

                  const vlUnit = posicao.quantidade > 0 ? inv.valorUnitarioLocal : 0;
                  const valorLocal = arredondar(vlUtilizado(), 2);
                  const taxa = inv.taxa > 0 ? inv.taxa : 1;
                  const valorReal = arredondar(valorLocal * taxa, 2);

                  await context.dispatch(acaoInvestimento.ALTERA, {
                     ...inv,
                     quantidade: posicao.quantidade,
                     custoMedio: posicao.custoMedio,
                     valorInvestido: posicao.valorInvestido,
                     valorUnitarioLocal: vlUnit,
                     valorLocal,
                     valorReal
                  });
               }

               resultado = { sucesso: true };
            }
         } catch (error) {
            console.error("Erro ao excluir movimentação: ", error);
            resultado = {
               sucesso: false,
               bloqueado: false,
               mensagem: "Ocorreu um erro ao excluir a movimentação."
            };
         }

         return resultado;
      }
   }
};
