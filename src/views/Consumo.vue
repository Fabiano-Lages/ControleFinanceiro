<template>
   <div class="principal">
      <header>
         <TituloListas valor="Consumo" />
      </header>
      <ControleConsumo
         :lista="listaConcessionaria"
         :idAbaSelecionado="concessionariaSelecionada?.id ?? 0"
         :naoIniciado="naoIniciado"
         @selecionaAba="selecionaAba"
         @iniciaControle="exibeFormularioInicio = true"
      />

      <div class="trabalho">
         <PainelConcessionaria
            v-for="concessionaria in listaConcessionaria" 
            :key="concessionaria.id" 
            :concessionaria="concessionaria"
            :class="concessionariaSelecionada.id == concessionaria.id ? 'active' : ''"
         />
      </div>

      <ModalInicioConsumo 
         v-if="exibeFormularioInicio"
         :listaTipo="listaTipo"
         :registro="registro"
         :concessionaria="concessionariaSelecionada"
         @fechaFormulario="fechaFormularioInicio"
         @salvarRegistro="salvaFormularioInicio"
      />
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted, ref } from "vue";
   import { useStore } from "../store/index.ts";
   import {
      acaoConsumo,
      acaoConcessionaria,
      acaoTipoConsumo
   } from "../store/actions.ts";
   import {
      formatarNumero,
   } from "../services/calculos.ts";
   import { mensagem } from "../services/funcoes.ts";
   import TituloListas from "../components/TituloListas.vue";
   import { IConsumo } from "../interfaces/IConsumo.ts";
   import PainelConcessionaria from "../components/PainelConcessionaria.vue";
   import ControleConsumo from "../components/ControleConsumo.vue";
   import ModalInicioConsumo from "../components/ModalInicioConsumo.vue";
   import { IConcessionaria } from "../interfaces/IConcessionaria.ts";

   export interface IConcessionariaIniciada {
      idConcessionaria: number,
      iniciada : boolean
   }

   export default defineComponent({
      name: "Consumo",
      components: {
         TituloListas,
         ControleConsumo,
         PainelConcessionaria,
         ModalInicioConsumo
      },
      setup() {
         const store = useStore();
         const listaConcessionaria = computed(() => store.state.concessionaria.concessionarias);
         const listaConsumo =  computed(() => store.state.consumo.consumos);
         const listaTipo =  computed(() => store.state.tipoConsumo.tipoConsumo);
         const registro = ref({} as IConsumo);
         const concessionariaSelecionada = ref({} as IConcessionaria);
         const exibeFormularioInicio = ref(false);

         const naoIniciado = ref([] as IConcessionariaIniciada[]);

         const selecionaAba = (concessionaria : IConcessionaria) => {
            concessionariaSelecionada.value = concessionaria;
         };

         const montaEstadoInicialAbas = () => {
            listaConcessionaria.value.forEach(conc => {
               let aux : IConcessionariaIniciada;
               let lst : IConsumo[];
               naoIniciado.value.push(aux = {
                  idConcessionaria : conc.id,
                  iniciada : false
               } as IConcessionariaIniciada);

               const mesPassado = new Date();
               mesPassado.setMonth(mesPassado.getMonth() - 1);

               lst = listaConsumo.value.filter(it => it.idConcessionaria = conc.id);
               if(lst && lst.length) {
                  aux.iniciada = lst[lst.length - 1].proxima.getTime() > mesPassado.getTime();
               }
            });
         };

         const carregarDados = async (): Promise<void> => {
            try {
               await Promise.all([
                  store.dispatch(acaoConcessionaria.LISTA),
                  store.dispatch(acaoTipoConsumo.LISTA),
                  store.dispatch(acaoConsumo.LISTA)
               ]);

               if(listaConcessionaria.value.length) {
                  selecionaAba(listaConcessionaria.value[0]);
                  montaEstadoInicialAbas();
               }
            } catch (error) {
               console.error("Erro ao carregar controle de consumo:", error);
               mensagem("Falha", "Erro ao carregar", "Não foi possível carregar os dados de consumo.");
            }
         };

         if(!listaConcessionaria.value || !listaConcessionaria.value.length) {
            onMounted(() => {
               carregarDados();
            });
         } else {
            selecionaAba(listaConcessionaria.value[0]);
            montaEstadoInicialAbas();
         }

         const fechaFormularioInicio = () => {
            exibeFormularioInicio.value = false;
            registro.value = {} as IConsumo;
         };

         const salvaFormularioInicio = (registro: IConsumo) => {
            console.log(registro);
         };

         return {
            naoIniciado,
            selecionaAba,
            formatarNumero,
            listaConcessionaria,
            concessionariaSelecionada,
            listaTipo,
            registro,
            exibeFormularioInicio,
            fechaFormularioInicio,
            salvaFormularioInicio
         };
      }
   });
</script>

<style scoped>
</style>
