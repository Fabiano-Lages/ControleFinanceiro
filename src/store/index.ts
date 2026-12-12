import { createStore, Store, useStore as vuexUseStore } from "vuex";
import type { InjectionKey } from "vue";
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
import { INotificacao } from "../interfaces/INotificacao.ts";
import { IEstadoHistoricoDividendo, historicoDividendo } from "./modulos/historicoDividendo/index.ts";

const segundosNotificacao = 7;

export const key: InjectionKey<Store<IEstado>> = Symbol();

export const store = createStore<IEstado>({
   state: {
      usuario: { 
         id: 1,
         nome: "Fabiano Teixeira Lages",
         email: "fabianolages@gmail.com",
         senha: ""
      },
      corretora: {} as IEstadoCorretora,
      tipoInvestimento: {} as IEstadoTipoInvestimento,
      papel: {} as IEstadoPapel,
      moeda: {} as IEstadoMoeda,
      investimento: {} as IEstadoInvestimento,
      movimento: {} as IEstadoMovimento,
      historicoPreco: {} as IEstadoHistoricoPreco,
      historicoDividendo: {} as IEstadoHistoricoDividendo,
      saldoCorretora: {} as IEstadoSaldoCorretora,
      notificacoes: []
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
      
   },
   modules: {
      corretora,
      tipoInvestimento,
      papel,
      moeda,
      investimento,
      movimento,
      historicoPreco,
      historicoDividendo,
      saldoCorretora
   }
});

export function useStore() : Store<IEstado> {
   return vuexUseStore(key);
};