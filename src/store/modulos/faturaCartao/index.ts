import { IFaturaCartao } from "../../../interfaces/IFaturaCartao.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoFaturaCartao } from "../../actions.ts";
import { mutacaoFaturaCartao } from "../../mutations.ts";
import { Module } from "vuex";
import { excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoFaturaCartao {
    faturas: IFaturaCartao[]
}

const tabela = "faturaCartao";

const ordenaFatura = (lista: IFaturaCartao[]) => {
    return (
        lista.sort((a, b) => a.vencimento.localeCompare(b.vencimento))
    );
};

export const faturaCartao: Module<IEstadoFaturaCartao, IEstado> = {
    state: () => ({
      faturas: []
    }),
    mutations: {
        [mutacaoFaturaCartao.LISTA](state, lista: IFaturaCartao[]) {
            state.faturas = ordenaFatura(lista);
        },
        [mutacaoFaturaCartao.ADICIONA](state, fatura: IFaturaCartao) {
            state.faturas.push(fatura);

            ordenaFatura(state.faturas);
        },
        [mutacaoFaturaCartao.ALTERA](state, fatura: IFaturaCartao) {
            const index = state.faturas.findIndex((c: IFaturaCartao) => c.id === fatura.id);
            if (index !== -1) {
                state.faturas[index] = fatura;

                ordenaFatura(state.faturas);
            }
        },
        [mutacaoFaturaCartao.EXCLUI](state, id: number) {
            const index = state.faturas.findIndex((c: IFaturaCartao) => c.id === id);
            if (index !== -1) {
                state.faturas.splice(index, 1);
            }
        }
    },
    actions: {
        [acaoFaturaCartao.LISTA](context) {
            return (
                banco
                    .listaRegistrosPorUsuario(tabela, context.rootState.login.usuario?.id || 0)
                    .then((lista) => {
                        context.commit(mutacaoFaturaCartao.LISTA, lista);
                    })
            );
        },
        [acaoFaturaCartao.ADICIONA](context, fatura: IFaturaCartao) {
            const registro = { ...fatura };
            if (!registro.idUsuario) {
                registro.idUsuario = context.rootState.login.usuario?.id || 0;
            }

            return (
                banco
                    .addData(tabela, registro)
                    .then((id) => {
                        registro.id = id;
                        context.commit(mutacaoFaturaCartao.ADICIONA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao adicionar fatura: ", error);
                        return (false);
                    })
            );
        },
        [acaoFaturaCartao.ALTERA](context, fatura: IFaturaCartao) {
            const registro = { ...fatura };
            return (
                banco
                    .updateData(tabela, registro.id, registro)
                    .then(() => {
                        context.commit(mutacaoFaturaCartao.ALTERA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao alterar fatura: ", error);
                        return (false);
                    })
            );
        },
        async [acaoFaturaCartao.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
            const resultado = await excluirRegistroComVinculos(tabela, id, [
                {
                    tabela: "lancamentoCartao",
                    campo: ["idfatura"],
                    mensagem: "Fatura está vinculada a um lançsmrnto de cartão."
                }
            ]);
            if (resultado.sucesso) {
                context.commit(mutacaoFaturaCartao.EXCLUI, id);
            }
            return resultado;
        }
    }
};