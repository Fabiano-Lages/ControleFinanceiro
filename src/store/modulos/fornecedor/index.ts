import { IGenerico } from "../../../interfaces/IGenerico.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoFornecedor } from "../../actions.ts";
import { mutacaoFornecedor } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoFornecedor {
    fornecedores: IGenerico[]
}

const tabela = "fornecedor";

export const fornecedor: Module<IEstadoFornecedor, IEstado> = {
    state: () => ({
      fornecedores: []
    }),
    mutations: {
        [mutacaoFornecedor.LISTA](state, lista: IGenerico[]) {
            state.fornecedores = lista;
            ordenaLista(state.fornecedores);
        },
        [mutacaoFornecedor.ADICIONA](state, fornecedor: IGenerico) {
            state.fornecedores.push(fornecedor);
            ordenaLista(state.fornecedores);
        },
        [mutacaoFornecedor.ALTERA](state, fornecedor: IGenerico) {
            const index = state.fornecedores.findIndex((c: IGenerico) => c.id === fornecedor.id);
            if (index !== -1) {
                state.fornecedores[index] = fornecedor;
                ordenaLista(state.fornecedores);
            }
        },
        [mutacaoFornecedor.EXCLUI](state, id: number) {
            const index = state.fornecedores.findIndex((c: IGenerico) => c.id === id);
            if (index !== -1) {
                state.fornecedores.splice(index, 1);
            }
        }
    },
    actions: {
        [acaoFornecedor.LISTA](context) {
            return (
                banco
                    .listaRegistros(tabela)
                    .then((lista) => {
                        context.commit(mutacaoFornecedor.LISTA, lista);
                    })
            );
        },
        [acaoFornecedor.ADICIONA](context, fornecedor: IGenerico) {
            const registro = { ...fornecedor };
            return (
                banco
                    .addData(tabela, registro)
                    .then((id) => {
                        registro.id = id;
                        context.commit(mutacaoFornecedor.ADICIONA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao adicionar fornecedor: ", error);
                        return (false);
                    })
            );
        },
        [acaoFornecedor.ALTERA](context, fornecedor: IGenerico) {
            const registro = { ...fornecedor };
            return (
                banco
                    .updateData(tabela, registro.id, registro)
                    .then(() => {
                        context.commit(mutacaoFornecedor.ALTERA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao alterar fornecedor: ", error);
                        return (false);
                    })
            );
        },
        async [acaoFornecedor.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
            const resultado = await excluirRegistroComVinculos(tabela, id, [
                {
                    tabela: "lancamentoCartao",
                    campo: ["idFornecedor"],
                    mensagem: "Fornecedor está vinculada a um lançsmrnto de cartão."
                },
                {
                    tabela: "itemOrcamento",
                    campo: "idFornecedor",
                    mensagem: "Fornecedor está vinculado a algum item de orçamento registrado."
                }
            ]);
            if (resultado.sucesso) {
                context.commit(mutacaoFornecedor.EXCLUI, id);
            }
            return resultado;
        }
    }
};