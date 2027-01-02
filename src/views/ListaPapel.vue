<template>
   <ListagemPapeis
      :lista="lista"
      v-if="lista"
      @removeRegistro="removeRegistro"
      @salvarRegistro="salvarRegistro"
   />
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoPapel, acaoTipoInvestimento } from "../store/actions.ts";
   import { IPapel } from "../interfaces/IPapel.ts";
   import ListagemPapeis from "../components/Listas/ListagemPapeis.vue";
   import { mensagem, notificarSalvamento, notificarExclusao, IResultadoExclusao } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ListaPapel",
      components: {
         ListagemPapeis
      },
      setup() {
         const store = useStore();
         const lista = computed(() => store.state.papel.papeis);
         const listaTP = computed(() => store.state.tipoInvestimento.tipoInvestimentos);

         const loadPapel = async () => {
            try {
               await store.dispatch(acaoPapel.LISTA);
            } catch (error) {
               console.error("Erro ao carregar os papéis:", error);
               mensagem('Falha', 'Erro ao carregar papéis', 'Ocorreu um erro ao tentar carregar os papéis.');
            }
         };

         const loadTiposInvestimento = async () => {
            try {
               await store.dispatch(acaoTipoInvestimento.LISTA);
            } catch (error) {
               console.error("Erro ao carregar os tipos de investimento:", error);
               mensagem('Falha', 'Erro ao carregar tipos de investimento', 'Ocorreu um erro ao tentar carregar os tipos de investimento.');
            }
         };

         onMounted(() => {
            if(!listaTP.value || listaTP.value.length === 0) {
               loadTiposInvestimento();
            }

            if(!lista.value || lista.value.length === 0) {
               loadPapel();
            }
         });

         const salvarRegistro = async (regTrab: IPapel) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoPapel.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoPapel.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'papel', 'o');
         };

         const removeRegistro = async (regTrab : IPapel) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoPapel.EXCLUI, regTrab.id);
               notificarExclusao(resultado, 'papel', 'o');
            }
         };

         return({
            lista,
            salvarRegistro,
            removeRegistro
         });
      }
   });
</script>

<style scoped>

</style>
