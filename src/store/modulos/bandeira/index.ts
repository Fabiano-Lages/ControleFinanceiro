import { IGenerico } from "../../../interfaces/IGenerico.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoBandeira } from "../../actions.ts";
import { mutacaoBandeira } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoBandeira {
    bandeiras: IGenerico[]
}

const tabela = "bandeira";

export const bandeira: Module<IEstadoBandeira, IEstado> = {
    mutations: {
        [mutacaoBandeira.LISTA](state, lista: IGenerico[]) {
            state.bandeiras = lista;
            ordenaLista(state.bandeiras);
        },
        [mutacaoBandeira.ADICIONA](state, bandeira: IGenerico) {
            state.bandeiras.push(bandeira);
            ordenaLista(state.bandeiras);
        },
        [mutacaoBandeira.ALTERA](state, bandeira: IGenerico) {
            const index = state.bandeiras.findIndex((c: IGenerico) => c.id === bandeira.id);
            if (index !== -1) {
                state.bandeiras[index] = bandeira;
                ordenaLista(state.bandeiras);
            }
        },
        [mutacaoBandeira.EXCLUI](state, id: number) {
            const index = state.bandeiras.findIndex((c: IGenerico) => c.id === id);
            if (index !== -1) {
                state.bandeiras.splice(index, 1);
            }
        }
    },
    actions: {
        [acaoBandeira.LISTA](context) {
            return (
                banco
                    .listaRegistros(tabela)
                    .then((lista) => {
                        context.commit(mutacaoBandeira.LISTA, lista);
                    })
            );
        },
        [acaoBandeira.ADICIONA](context, bandeira: IGenerico) {
            const registro = { ...bandeira };
            return (
                banco
                    .addData(tabela, registro)
                    .then((id) => {
                        registro.id = id;
                        context.commit(mutacaoBandeira.ADICIONA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao adicionar bandeira: ", error);
                        return (false);
                    })
            );
        },
        [acaoBandeira.ALTERA](context, bandeira: IGenerico) {
            const registro = { ...bandeira };
            return (
                banco
                    .updateData(tabela, registro.id, registro)
                    .then(() => {
                        context.commit(mutacaoBandeira.ALTERA, registro);
                        return (true);
                    })
                    .catch((error) => {
                        console.error("Erro ao alterar bandeira: ", error);
                        return (false);
                    })
            );
        },
        async [acaoBandeira.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
            const resultado = await excluirRegistroComVinculos(tabela, id, [
                {
                    tabela: "cartao",
                    campo: ["idBandeira"],
                    mensagem: "Bandeira está vinculada a pelo menos um cartão."
                }
            ]);
            if (resultado.sucesso) {
                context.commit(mutacaoBandeira.EXCLUI, id);
            }
            return resultado;
        }
    }
};