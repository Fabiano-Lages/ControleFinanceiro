<template>
   <div class="filtros">
      <label>Filtro:</label>
      <select v-model.number="filtroCorretora" @change="emitirFiltro">
         <option :value="0">Todas as Corretoras</option>
         <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
      </select>
      <select v-model.number="filtroTipo" @change="emitirFiltro">
         <option :value="0">Todos os Tipos</option>
         <option v-for="t in tiposDaCorretora" :key="t.id" :value="t.id">{{ t.nome }}</option>
      </select>
      <select v-model.number="filtroPapel" @change="emitirFiltro">
         <option :value="0">Todos os Papéis</option>
         <option v-for="p in papeisDaCorretora" :key="p.id" :value="p.id">{{ p.nome }}</option>
      </select>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, ref, watch } from "vue";
   import { useStore } from "../store/index.ts";
   import { ITipoInvestimento } from "../interfaces/ITipoInvestimento.ts";
   import { IPapel } from "../interfaces/IPapel.ts";

   export interface IFiltroInvestimento {
      idCorretora: number;
      idTipoInvestimento: number;
      idPapel: number;
   }

   export default defineComponent({
      name: "ControleFiltroInvestimento",
      emits: ["filtrar"],
      setup(_props, { emit }) {
         const store = useStore();
         const filtroCorretora = ref(0);
         const filtroTipo = ref(0);
         const filtroPapel = ref(0);

         const corretoras = computed(() => store.state.corretora.corretoras || []);
         const tipos = computed(() => store.state.tipoInvestimento.tipoInvestimentos || []);
         const papeis = computed(() => store.state.papel.papeis || []);
         const investimentos = computed(() => store.state.investimento.investimentos || []);
         
         const papeisDaCorretora = computed<IPapel[]>(() => {
            const idCorretoraSelecionada = filtroCorretora.value;
            const idTipoSelecionado = filtroTipo.value;
            let retorno : IPapel[] = [];

            if (idCorretoraSelecionada > 0) {
               const idsPapeisUnicos = investimentos.value.filter(it => it.idCorretora === idCorretoraSelecionada).map(op => op.idPapel);
               const idsTiposUnicos = investimentos.value.filter(it => it.idCorretora === idCorretoraSelecionada).map(op => op.idTipoInvestimento);

               retorno.push(...papeis.value.filter((p) => idsPapeisUnicos.includes(p.id) && idsTiposUnicos.includes(p.idTipoInvestimento)));
            }  else if(idTipoSelecionado > 0) { 
               const idsTiposUnicos = investimentos.value.filter(it => it.idTipoInvestimento === idTipoSelecionado).map(op => op.idTipoInvestimento);
               
               retorno.push(...papeis.value.filter((p) => idsTiposUnicos.includes(p.idTipoInvestimento)));
            } else {
               retorno.push(...papeis.value);
            }

            return(retorno);
         });

         const tiposDaCorretora = computed<ITipoInvestimento[]>(() => {
            const idCorretoraSelecionada = filtroCorretora.value;
            let retorno : ITipoInvestimento[] = [];

            if (idCorretoraSelecionada > 0) {
               const idsTiposUnicos = investimentos.value.filter(it => it.idCorretora === idCorretoraSelecionada).map(op => op.idTipoInvestimento);
               retorno.push(...tipos.value.filter((p) => idsTiposUnicos.includes(p.id)));
            } else {
               retorno.push(...tipos.value);
            }

            return(retorno);
         });

         const emitirFiltro = (): void => {
            emit("filtrar", {
               idCorretora: filtroCorretora.value,
               idTipoInvestimento: filtroTipo.value,
               idPapel: filtroPapel.value
            } as IFiltroInvestimento);
         };

         watch(
            () => filtroCorretora.value,
            (novaCorretora) => {
               filtroPapel.value = (novaCorretora && papeisDaCorretora.value.length === 1
                                          ? papeisDaCorretora.value[0].id
                                          : 0
                                       );
               filtroTipo.value = (novaCorretora && tiposDaCorretora.value.length === 1
                                          ? tiposDaCorretora.value[0].id
                                          : 0
                                       );
            }
         );

         watch(
            () => filtroTipo.value,
            (novoTipo) => {
               filtroPapel.value = (novoTipo && papeisDaCorretora.value.length === 1
                                          ? papeisDaCorretora.value[0].id
                                          : 0
                                   );
            }
         );

         return {
            filtroCorretora,
            filtroTipo,
            filtroPapel,
            corretoras,
            tiposDaCorretora,
            papeisDaCorretora,
            emitirFiltro
         };
      }
   });
</script>

<style scoped>
   .filtros {
      min-width: 390px;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
   }

   select {
      padding: 5px 10px;
      background-color: #ddd;
      color: #444;
      font-weight: bold;
      border-radius: 4px;
   }

   select option {
      background-color: #ddd;
      font-weight: 500;
   }
</style>
