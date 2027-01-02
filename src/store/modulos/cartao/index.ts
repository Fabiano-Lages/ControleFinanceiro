import { ICartao } from "../../../interfaces/ICartao.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoCartao } from "../../actions.ts";
import { mutacaoCartao } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoCartao {
    cartoes: ICartao[]
}

const tabela = "cartao";

export const cartao: Module<IEstadoCartao, IEstado> = {
    mutations: {
        [mutacaoCartao.LISTA](state, lista: ICartao[]) {
            state.cartoes = lista;
            ordenaLista(state.cartoes);
        },
        [mutacaoCartao.ADICIONA](state, cartao: ICartao) {
            state.cartoes.push(cartao);
            ordenaLista(state.cartoes);
        },
        [mutacaoCartao.ALTERA](state, cartao: ICartao) {
            const index = state.cartoes.findIndex((c: ICartao) => c.id === cartao.id);
            if (index !== -1) {
                state.cartoes[index] = cartao;
                ordenaLista(state.cartoes);
            }
        },
        [mutacaoCartao.EXCLUI](state, id: number) {
            const index = state.cartoes.findIndex((c: ICartao) => c.id === id);
            if (index !== -1) {
                state.cartoes.splice(index, 1);
            }
        }
    },
    actions: {
        [acaoCartao.LISTA](context) {
            return (
                banco
                    .listaRegistrosPorUsuario(tabela, context.rootState.login.usuario?.id || 0)
                    .then((lista) => {
                        context.commit(mutacaoCartao.LISTA, lista);
                    })
            );
        },
        [acaoCartao.ADICIONA](context, cartao: ICartao) {
            const registro = { ...cartao };
            if (!registro.idUsuario) {
                registro.idUsuario = context.rootState.login.usuario?.id || 0;
            }

            return (
                banco
                    .addData(tabela, registro)
                    .then((id) => {
                        registro.id = id;
                        context.commit(mutacaoCartao.ADICIONA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao adicionar cartão: ", error);
                        return (false);
                    })
            );
        },
        [acaoCartao.ALTERA](context, cartao: ICartao) {
            const registro = { ...cartao };
            return (
                banco
                    .updateData(tabela, registro.id, registro)
                    .then(() => {
                        context.commit(mutacaoCartao.ALTERA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao alterar cartão: ", error);
                        return (false);
                    })
            );
        },
        async [acaoCartao.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
            const resultado = await excluirRegistroComVinculos(tabela, id, [
                {
                    tabela: "lancamentoCartao",
                    campo: ["idCartao"],
                    mensagem: "Cartão possui lançamentos."
                }
            ]);
            if (resultado.sucesso) {
                context.commit(mutacaoCartao.EXCLUI, id);
            }
            return resultado;
        }
    }
};