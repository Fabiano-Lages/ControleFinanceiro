<template>
   <div class="filtros">
      <label>Filtro:</label>
      <select v-model.number="filtroCorretora" @change="emitirFiltro">
         <option :value="0">Todas as Corretoras</option>
         <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
      </select>
      <select v-model.number="filtroTipo" @change="emitirFiltro">
         <option :value="0">Todos os Tipos</option>
         <option v-for="t in tipos" :key="t.id" :value="t.id">{{ t.nome }}</option>
      </select>
      <select v-model.number="filtroPapel" @change="emitirFiltro">
         <option :value="0">Todos os Papéis</option>
         <option v-for="p in papeis" :key="p.id" :value="p.id">{{ p.nome }}</option>
      </select>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, ref } from "vue";
   import { useStore } from "../store/index.ts";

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

         const emitirFiltro = (): void => {
            emit("filtrar", {
               idCorretora: filtroCorretora.value,
               idTipoInvestimento: filtroTipo.value,
               idPapel: filtroPapel.value
            } as IFiltroInvestimento);
         };

         return {
            filtroCorretora,
            filtroTipo,
            filtroPapel,
            corretoras,
            tipos,
            papeis,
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
