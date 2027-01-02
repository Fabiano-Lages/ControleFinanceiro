import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoLancamentoCartao } from "../../actions.ts";
import { mutacaoLancamentoCartao } from "../../mutations.ts";
import { Module } from "vuex";
import { ILancamentoCartao } from "../../../interfaces/ILancamentoCartao.ts";

export interface IEstadoLancamentoCartao {
    lancamentos: ILancamentoCartao[]
}

const tabela = "lancamentoCartao";

const ordenalancamento = (lista: ILancamentoCartao[]) => {
    return (
        lista.sort((a, b) => a.data.localeCompare(b.data))
    );
};

export const lancamentoCartao: Module<IEstadoLancamentoCartao, IEstado> = {
    state: () => ({
      lancamentos: []
    }),
    mutations: {
        [mutacaoLancamentoCartao.LISTA](state, lista: ILancamentoCartao[]) {
            state.lancamentos = ordenalancamento(lista);
        },
        [mutacaoLancamentoCartao.ADICIONA](state, lancamento: ILancamentoCartao) {
            state.lancamentos.push(lancamento);

            ordenalancamento(state.lancamentos);
        },
        [mutacaoLancamentoCartao.ALTERA](state, lancamento: ILancamentoCartao) {
            const index = state.lancamentos.findIndex((c: ILancamentoCartao) => c.id === lancamento.id);
            if (index !== -1) {
                state.lancamentos[index] = lancamento;

                ordenalancamento(state.lancamentos);
            }
        },
        [mutacaoLancamentoCartao.EXCLUI](state, id: number) {
            const index = state.lancamentos.findIndex((c: ILancamentoCartao) => c.id === id);
            if (index !== -1) {
                state.lancamentos.splice(index, 1);
            }
        }
    },
    actions: {
        [acaoLancamentoCartao.LISTA](context) {
            return (
                banco
                    .listaRegistrosPorUsuario(tabela, context.rootState.login.usuario?.id || 0)
                    .then((lista) => {
                        context.commit(mutacaoLancamentoCartao.LISTA, lista);
                    })
            );
        },
        [acaoLancamentoCartao.ADICIONA](context, lancamento: ILancamentoCartao) {
            const registro = { ...lancamento };
            if (!registro.idUsuario) {
                registro.idUsuario = context.rootState.login.usuario?.id || 0;
            }

            return (
                banco
                    .addData(tabela, registro)
                    .then((id) => {
                        registro.id = id;
                        context.commit(mutacaoLancamentoCartao.ADICIONA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao adicionar lancamento: ", error);
                        return (false);
                    })
            );
        },
        [acaoLancamentoCartao.ALTERA](context, lancamento: ILancamentoCartao) {
            const registro = { ...lancamento };
            return (
                banco
                    .updateData(tabela, registro.id, registro)
                    .then(() => {
                        context.commit(mutacaoLancamentoCartao.ALTERA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao alterar lancamento: ", error);
                        return (false);
                    })
            );
        },
        async [acaoLancamentoCartao.EXCLUI](context, id: number): Promise<boolean> {
            const resultado = await banco.deleteData(tabela, id);
            if (resultado) {
                context.commit(mutacaoLancamentoCartao.EXCLUI, id);
            }
            return resultado;
        }
    }
};