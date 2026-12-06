<template>
   <ListagemTipoInvestimento 
      :lista="lista" 
      v-if="lista"
      nomeLista="Tipo de investimento" 
      @removeRegistro="removeRegistro"
      @salvarRegistro="salvarRegistro"
   />
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoTipoInvestimento } from "../store/actions.ts";
   import { ITipoInvestimento } from "../interfaces/ITipoInvestimento.ts";
   import ListagemTipoInvestimento from "../components/ListagemTipoInvestimento.vue";
   import { mensagem, notificarSalvamento, notificarExclusao, IResultadoExclusao } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ListaTipoInvestimento",
      components: {
         ListagemTipoInvestimento
      },
      setup() {
         const store = useStore();
         const lista = computed(() => store.state.tipoInvestimento.tipoInvestimentos);

         const loadTipoInvestimento = async () => {
            try {
               await store.dispatch(acaoTipoInvestimento.LISTA);
            } catch (error) {
               console.error("Erro ao carregar os tipos de investimento:", error);
               mensagem('Falha', 'Erro ao carregar tipos de investimento', 'Ocorreu um erro ao tentar carregar os tipos de investimento.');
            }
         };

         onMounted(() => {
            if(!lista.value || lista.value.length === 0) {
               loadTipoInvestimento();
            }
         });

         const salvarRegistro = async (regTrab: ITipoInvestimento) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoTipoInvestimento.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoTipoInvestimento.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'tipo de investimento', 'o');
         };

         const removeRegistro = async (regTrab: ITipoInvestimento) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoTipoInvestimento.EXCLUI, regTrab.id);
               notificarExclusao(resultado, 'tipo de investimento', 'o');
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
