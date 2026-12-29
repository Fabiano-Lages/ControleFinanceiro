import { Module } from "vuex";
import { ISaldoCorretora } from "../../../interfaces/ISaldoCorretora.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoHistoricoDividendo, acaoSaldoCorretora } from "../../actions.ts";
import { mutacaoSaldoCorretora } from "../../mutations.ts";
import { IResultadoExclusao, mensagem } from "../../../services/funcoes.ts";
import { arredondar } from "../../../services/calculos.ts";
import { IHistoricoDividendo } from "../../../interfaces/IHistoricoDividendo.ts";

export interface IEstadoSaldoCorretora {
   lancamentos: ISaldoCorretora[];
}

export interface IDadosTransferencia {
   idCorretoraOrigem: number;
   idCorretoraDestino: number;
   idMoeda: number;
   data: string;
   valor: number;
   descricao: string;
}

const tabela = "saldoCorretora";

const ordenarLancamentosDesc = (lista: ISaldoCorretora[]): void => {
   lista.sort((a, b) => {
      let comp = b.data.localeCompare(a.data);
      if (comp === 0) {
         comp = (b.id || 0) - (a.id || 0);
      }
      return comp;
   });
};

export const saldoCorretora: Module<IEstadoSaldoCorretora, IEstado> = {
   state: () => ({
      lancamentos: []
   }),
   mutations: {
      [mutacaoSaldoCorretora.LISTA](state, lista: ISaldoCorretora[]) {
         state.lancamentos = lista;
         ordenarLancamentosDesc(state.lancamentos);
      },
      [mutacaoSaldoCorretora.ADICIONA](state, lancamento: ISaldoCorretora) {
         state.lancamentos.push(lancamento);
         ordenarLancamentosDesc(state.lancamentos);
      },
      [mutacaoSaldoCorretora.EXCLUI](state, id: number) {
         const index = state.lancamentos.findIndex((item) => item.id === id);
         if (index !== -1) {
            state.lancamentos.splice(index, 1);
         }
      }
   },
   actions: {
      async [acaoSaldoCorretora.LISTA](context): Promise<void> {
         const idUsuario = context.rootState.login.usuario?.id ?? 0;
         const lista = await banco.listaRegistrosPorUsuario<ISaldoCorretora>(tabela, idUsuario);
         context.commit(mutacaoSaldoCorretora.LISTA, lista);
      },
      async [acaoSaldoCorretora.ADICIONA](context, lancamento: Omit<ISaldoCorretora, 'id'>): Promise<boolean> {
         let sucesso = false;
         try {
            const { imposto, rendimento, ...resto } = lancamento;
            const registro : Omit<ISaldoCorretora, 'id'> = { ...resto };
            if(!registro.idUsuario) {
               registro.idUsuario = context.rootState.login.usuario?.id || 0;
            }
            const id = await banco.addData(tabela, registro);
            const registroSalvo: ISaldoCorretora = { ...registro, id };
            context.commit(mutacaoSaldoCorretora.ADICIONA, registroSalvo);
            sucesso = true;

            if(sucesso) {
               if(lancamento.tipo === "DIVIDENDO") {
                  const novoItem : Omit<IHistoricoDividendo, 'id'> = {
                     data: lancamento.data,
                     idCorretora: lancamento.idCorretora,
                     idSaldo: id,
                     idPapel: lancamento.idPapel ? lancamento.idPapel : 0,
                     idMoeda: lancamento.idMoeda,
                     descricao: lancamento.descricao,
                     rendimento: rendimento ?? 0,
                     imposto: imposto ?? 0,
                     valor: lancamento.valor
                  };

                  const resultado = await context.dispatch(acaoHistoricoDividendo.ADICIONA_DIVIDENDO, novoItem);
                  if(resultado.erro) {
                     mensagem("Falha", "Erro no histórico de Dividendos", resultado.mensagem);
                  }

                  sucesso = resultado.sucesso;
               }
            }
         } catch (error) {
            console.error("Erro ao adicionar lançamento de saldo: ", error);
         }
         return sucesso;
      },
      async [acaoSaldoCorretora.TRANSFERIR](context, dados: IDadosTransferencia): Promise<IResultadoExclusao> {
         let resultado: IResultadoExclusao = { sucesso: false };

         if (dados.idCorretoraOrigem === dados.idCorretoraDestino) {
            resultado = {
               sucesso: false,
               bloqueado: true,
               mensagem: "Selecione corretoras diferentes para origem e destino."
            };
         } else if (dados.valor <= 0) {
            resultado = {
               sucesso: false,
               bloqueado: true,
               mensagem: "O valor da transferência deve ser maior que zero."
            };
         } else {
            try {
               const valorAbs = arredondar(dados.valor, 2);
               const idTransferencia = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
               const descPadrao = dados.descricao && dados.descricao.trim() !== ""
                  ? dados.descricao.trim()
                  : "Transferência entre contas";

               const saida: Omit<ISaldoCorretora, 'id'> = {
                  idCorretora: dados.idCorretoraOrigem,
                  idMoeda: dados.idMoeda,
                  data: dados.data,
                  tipo: 'TRANSFERENCIA_SAIDA',
                  valor: -valorAbs,
                  descricao: descPadrao,
                  idTransferencia,
                  idUsuario: context.rootState.login.usuario?.id
               };

               const entrada: Omit<ISaldoCorretora, 'id'> = {
                  idCorretora: dados.idCorretoraDestino,
                  idMoeda: dados.idMoeda,
                  data: dados.data,
                  tipo: 'TRANSFERENCIA_ENTRADA',
                  valor: valorAbs,
                  descricao: descPadrao,
                  idTransferencia,
                  idUsuario: context.rootState.login.usuario?.id
               };

               const idSaida = await banco.addData(tabela, saida);
               context.commit(mutacaoSaldoCorretora.ADICIONA, { ...saida, id: idSaida });

               const idEntrada = await banco.addData(tabela, entrada);
               context.commit(mutacaoSaldoCorretora.ADICIONA, { ...entrada, id: idEntrada });

               resultado = { sucesso: true };
            } catch (error) {
               console.error("Erro ao realizar transferência: ", error);
               resultado = {
                  sucesso: false,
                  bloqueado: false,
                  mensagem: "Erro ao registrar transferência entre corretoras."
               };
            }
         }

         return resultado;
      },
      async [acaoSaldoCorretora.EXCLUI](context, lancamento: ISaldoCorretora): Promise<IResultadoExclusao> {
         let resultado: IResultadoExclusao = { sucesso: false };

         if (lancamento.idMovimento) {
            resultado = {
               sucesso: false,
               bloqueado: true,
               mensagem: "Este lançamento está vinculado a uma compra/venda. Exclua-o pela lista de movimentações do investimento."
            };
         } else {
            try {
               if (lancamento.idTransferencia) {
                  const vinculados = context.state.lancamentos.filter(
                     (item) => item.idTransferencia === lancamento.idTransferencia
                  );
                  for (const item of vinculados) {
                     await banco.deleteData(tabela, item.id);
                     context.commit(mutacaoSaldoCorretora.EXCLUI, item.id);
                  }
               } else {
                  await banco.deleteData(tabela, lancamento.id);
                  context.commit(mutacaoSaldoCorretora.EXCLUI, lancamento.id);
               }
               resultado = { sucesso: true };

               if(lancamento.tipo === "DIVIDENDO") {
                  resultado = await context.dispatch(acaoHistoricoDividendo.EXCLUI_DIVIDENDO_ASSOCIADO, lancamento.id);
                  if(!resultado.sucesso && resultado.mensagem) {
                     mensagem("Falha", "Erro no histórico de Dividendos", resultado.mensagem);
                  }
               }
            } catch (error) {
               console.error("Erro ao excluir lançamento de saldo: ", error);
               resultado = {
                  sucesso: false,
                  bloqueado: false,
                  mensagem: "Ocorreu um erro ao tentar excluir o lançamento."
               };
            }
         }

         return resultado;
      },
      async [acaoSaldoCorretora.EXCLUI_POR_MOVIMENTO](context, idMovimento: number): Promise<void> {
         try {
            if (!context.state.lancamentos || context.state.lancamentos.length === 0) {
               await context.dispatch(acaoSaldoCorretora.LISTA);
            }
            const vinculados = context.state.lancamentos.filter((item) => item.idMovimento === idMovimento);
            for (const item of vinculados) {
               await banco.deleteData(tabela, item.id);
               context.commit(mutacaoSaldoCorretora.EXCLUI, item.id);
            }
         } catch (error) {
            console.error("Erro ao remover lançamento de saldo vinculado ao movimento: ", error);
         }
      }
   }
};
