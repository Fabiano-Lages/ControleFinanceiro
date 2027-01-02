import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoItemOrcamento } from "../../actions.ts";
import { mutacaoItemOrcamento } from "../../mutations.ts";
import { Module } from "vuex";
import { IItemOrcamento } from "../../../interfaces/IItemOrcamento.ts";

export interface IEstadoItemOrcamento {
    itens: IItemOrcamento[]
}

const tabela = "itemOrcamento";

const ordenaitem = (lista: IItemOrcamento[]) => {
    return (
        lista.sort((a, b) => a.dia - b.dia)
    );
};

export const itemOrcamento: Module<IEstadoItemOrcamento, IEstado> = {
    state: () => ({
      itens: []
    }),
    mutations: {
        [mutacaoItemOrcamento.LISTA](state, lista: IItemOrcamento[]) {
            state.itens = ordenaitem(lista);
        },
        [mutacaoItemOrcamento.ADICIONA](state, item: IItemOrcamento) {
            state.itens.push(item);

            ordenaitem(state.itens);
        },
        [mutacaoItemOrcamento.ALTERA](state, item: IItemOrcamento) {
            const index = state.itens.findIndex((c: IItemOrcamento) => c.id === item.id);
            if (index !== -1) {
                state.itens[index] = item;

                ordenaitem(state.itens);
            }
        },
        [mutacaoItemOrcamento.EXCLUI](state, id: number) {
            const index = state.itens.findIndex((c: IItemOrcamento) => c.id === id);
            if (index !== -1) {
                state.itens.splice(index, 1);
            }
        }
    },
    actions: {
        [acaoItemOrcamento.LISTA](context) {
            return (
                banco
                    .listaRegistrosPorUsuario(tabela, context.rootState.login.usuario?.id || 0)
                    .then((lista) => {
                        context.commit(mutacaoItemOrcamento.LISTA, lista);
                    })
            );
        },
        [acaoItemOrcamento.ADICIONA](context, item: IItemOrcamento) {
            const registro = { ...item };
            if (!registro.idUsuario) {
                registro.idUsuario = context.rootState.login.usuario?.id || 0;
            }

            return (
                banco
                    .addData(tabela, registro)
                    .then((id) => {
                        registro.id = id;
                        context.commit(mutacaoItemOrcamento.ADICIONA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao adicionar item ao orçamento: ", error);
                        return (false);
                    })
            );
        },
        [acaoItemOrcamento.ALTERA](context, item: IItemOrcamento) {
            const registro = { ...item };
            return (
                banco
                    .updateData(tabela, registro.id, registro)
                    .then(() => {
                        context.commit(mutacaoItemOrcamento.ALTERA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao alterar item de orçamento: ", error);
                        return (false);
                    })
            );
        },
        async [acaoItemOrcamento.EXCLUI](context, id: number): Promise<boolean> {
            const resultado = await banco.deleteData(tabela, id);
            if (resultado) {
                context.commit(mutacaoItemOrcamento.EXCLUI, id);
            }
            return resultado;
        }
    }
};