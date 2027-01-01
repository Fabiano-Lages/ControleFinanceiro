import { createStore, Store, useStore as vuexUseStore } from "vuex";
import type { InjectionKey } from "vue";
import { banco } from "../services/banco.ts";
import { IEstado } from "../interfaces/IEstado.ts";
import { IEstadoCorretora, corretora } from "./modulos/corretora/index.ts";
import { IEstadoTipoInvestimento, tipoInvestimento } from "./modulos/tipoinvestimento/index.ts";
import { IEstadoPapel, papel } from "./modulos/papel/index.ts";
import { IEstadoMoeda, moeda } from "./modulos/moeda/index.ts";
import { IEstadoInvestimento, investimento } from "./modulos/investimento/index.ts";
import { IEstadoMovimento, movimento } from "./modulos/movimento/index.ts";
import { IEstadoHistoricoPreco, historicoPreco } from "./modulos/historicoPreco/index.ts";
import { IEstadoSaldoCorretora, saldoCorretora } from "./modulos/saldoCorretora/index.ts";
import { Notificacao } from "./mutations.ts";
import { acaoBanco } from "./actions.ts";
import { INotificacao } from "../interfaces/INotificacao.ts";
import { mensagem } from "../services/funcoes.ts";
import { IEstadoHistoricoDividendo, historicoDividendo } from "./modulos/historicoDividendo/index.ts";
import { IResultado } from "../interfaces/IResultado.ts";
import { IEstadoUsuario, usuario as login } from "./modulos/usuario/index.ts";
import { IEstadoChave, chave } from "./modulos/chave/index.ts";
import { IEstadoConcessionaria, concessionaria } from "./modulos/concessionaria/index.ts";
import { IEstadoConsumo, consumo } from "./modulos/consumo/index.ts";
import { IEstadoTipoConsumo, tipoConsumo } from "./modulos/tipoConsumo/index.ts";
import { IEstadoFornecedor, fornecedor } from "./modulos/fornecedor/index.ts";
import { IEstadoBandeira, bandeira } from "./modulos/bandeira/index.ts";
import { IEstadoCartao, cartao } from "./modulos/cartao/index.ts";
import { IEstadoFaturaCartao, faturaCartao } from "./modulos/faturaCartao/index.ts";
import { IEstadoLancamentoCartao, lancamentoCartao } from "./modulos/lancamentoCartao/index.ts";
import { IEstadoItemOrcamento, itemOrcamento } from "./modulos/itemOrcamento/index.ts";

const segundosNotificacao = 7;

export const key: InjectionKey<Store<IEstado>> = Symbol();

export const store = createStore<IEstado>({
   state: {
      login: {} as IEstadoUsuario,
      corretora: {} as IEstadoCorretora,
      tipoInvestimento: {} as IEstadoTipoInvestimento,
      papel: {} as IEstadoPapel,
      moeda: {} as IEstadoMoeda,
      investimento: {} as IEstadoInvestimento,
      movimento: {} as IEstadoMovimento,
      historicoPreco: {} as IEstadoHistoricoPreco,
      historicoDividendo: {} as IEstadoHistoricoDividendo,
      saldoCorretora: {} as IEstadoSaldoCorretora,
      notificacoes: [],
      chave: {} as IEstadoChave,
      concessionaria: {} as IEstadoConcessionaria,
      tipoConsumo: {} as IEstadoTipoConsumo,
      consumo: {} as IEstadoConsumo,
      fornecedor: {} as IEstadoFornecedor,
      bandeira: {} as IEstadoBandeira,
      cartao: {} as IEstadoCartao,
      faturaCartao: {} as IEstadoFaturaCartao,
      lancamentoCartao: {} as IEstadoLancamentoCartao,
      itemOrcamento: {} as IEstadoItemOrcamento
   },
   mutations: {
      [Notificacao.NOTIFICAR](state, novaNotificacao: INotificacao) {
         novaNotificacao.id = new Date().getTime();
         state.notificacoes.push(novaNotificacao);

         setTimeout(() => {
            state.notificacoes.splice(state.notificacoes.findIndex(ntf => ntf.id == novaNotificacao.id), 1);
         }, segundosNotificacao * 1000);
      }
   },
   actions: {
      async [acaoBanco.EXPORTAR_BANCO]() {
         const resultado: IResultado = await banco.exportDatabase();
         mensagem(resultado.sucesso ? "Sucesso" : "Falha", "Exportação do Banco", resultado.mensagem);
      },
      async [acaoBanco.IMPORTAR_BANCO](_, jsonData) {
         const resultado: IResultado = await banco.importDatabase(jsonData);
         mensagem(resultado.sucesso ? "Sucesso" : "Falha", "Exportação do Banco", resultado.mensagem);
      },
      async [acaoBanco.BANCO_VAZIO]() {
         return (
            await banco.estaVazio()
         );
      }
   },
   modules: {
      login,
      corretora,
      tipoInvestimento,
      papel,
      moeda,
      investimento,
      movimento,
      historicoPreco,
      historicoDividendo,
      saldoCorretora,
      chave,
      concessionaria,
      tipoConsumo,
      consumo,
      bandeira,
      cartao,
      fornecedor,
      faturaCartao,
      lancamentoCartao,
      itemOrcamento
   }
});

export function useStore(): Store<IEstado> {
   return vuexUseStore(key);
};