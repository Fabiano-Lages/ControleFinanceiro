<template>
   <ListagemCartoes
      :lista="lista"
      v-if="lista"
      @removeRegistro="removeRegistro"
      @salvarRegistro="salvarRegistro"
   />
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoCartao, acaoBandeira } from "../store/actions.ts";
   import { ICartao } from "../interfaces/ICartao.ts";
   import ListagemCartoes from "../components/Listas/ListagemCartoes.vue";
   import { mensagem, notificarSalvamento, notificarExclusao, IResultadoExclusao } from "../services/funcoes.ts";

    export default defineComponent({
        name: 'ListaCartao',
        components: {
            ListagemCartoes
        },
        setup() {
         const store = useStore();
         const lista = computed(() => store.state.cartao.cartoes);
         const listaBnd = computed(() => store.state.bandeira.bandeiras);

         const loadCartao = async () => {
            try {
               await store.dispatch(acaoCartao.LISTA);
            } catch (error) {
               console.error("Erro ao carregar os cartões:", error);
               mensagem('Falha', 'Erro ao carregar cartões', 'Ocorreu um erro ao tentar carregar os cartões.');
            }
         };

         const loadBandeiras = async () => {
            try {
               await store.dispatch(acaoBandeira.LISTA);
            } catch (error) {
               console.error("Erro ao carregar as bandeiras de cartão:", error);
               mensagem('Falha', 'Erro ao carregar as bandeiras de cartão', 'Ocorreu um erro ao tentar carregar as bandeiras de cartão.');
            }
         };

         onMounted(() => {
            if(!listaBnd.value || listaBnd.value.length === 0) {
               loadBandeiras();
            }

            if(!lista.value || lista.value.length === 0) {
               loadCartao();
            }
         });

         const salvarRegistro = async (regTrab: ICartao) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoCartao.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoCartao.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'cartão', 'o');
         };

         const removeRegistro = async (regTrab : ICartao) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoCartao.EXCLUI, regTrab.id);
               notificarExclusao(resultado, 'cartão', 'o');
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