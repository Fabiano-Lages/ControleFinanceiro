<template>
   <div class="principal">
      <header>
         <TituloListas valor="Consumo" />
      </header>
      <ControleConsumo
         :lista="listaConcessionaria"
         :idAbaSelecionado="concessionariaSelecionada?.id ?? 0"
         :naoIniciado="naoIniciado"
         :registroSelecionado="registroSelecionado"
         @selecionaAba="selecionaAba"
         @iniciaControle="exibeFormularioInicio = true"
         @marcaLeitura="exibeFormularioLeitura = true"
         @fechaMes="exibeFormularioFechamentoMes = true"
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
         :concessionaria="concessionariaSelecionada"
         @fechaFormulario="fechaFormulario"
         @salvarRegistro="salvaFormulario"
      />

      <ModalLeituraConsumo 
         v-if="exibeFormularioLeitura && registroSelecionado"
         :concessionaria="concessionariaSelecionada"
         :registro="registroSelecionado"
         @fechaFormulario="fechaFormulario"
         @salvarLeitura="salvaFormulario"
      />

      <ModalFechaMesConsumo 
         v-if="exibeFormularioFechamentoMes && registroSelecionado"
         :concessionaria="concessionariaSelecionada"
         :registro="registroSelecionado"
         @fechaFormulario="fechaFormulario"
         @salvarLeitura="salvaFormulario"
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
   import { mensagem, notificarSalvamento } from "../services/funcoes.ts";
   import TituloListas from "../components/TituloListas.vue";
   import { IConsumo } from "../interfaces/IConsumo.ts";
   import PainelConcessionaria from "../components/PainelConcessionaria.vue";
   import ControleConsumo from "../components/ControleConsumo.vue";
   import ModalInicioConsumo from "../components/ModalInicioConsumo.vue";
   import { IConcessionaria } from "../interfaces/IConcessionaria.ts";
   import ModalLeituraConsumo from "../components/ModalLeituraConsumo.vue";
   import ModalFechaMesConsumo from "../components/ModalFechaMesConsumo.vue";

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
         ModalInicioConsumo,
         ModalLeituraConsumo,
         ModalFechaMesConsumo
      },
      setup() {
         const store = useStore();
         const listaConcessionaria = computed(() => store.state.concessionaria.concessionarias);
         const listaConsumo =  computed(() => store.state.consumo.consumos);
         const listaTipo =  computed(() => store.state.tipoConsumo.tipoConsumo);
         const registroSelecionado = ref({} as IConsumo | undefined);
         const concessionariaSelecionada = ref({} as IConcessionaria);
         const exibeFormularioInicio = ref(false);
         const exibeFormularioLeitura = ref(false);
         const exibeFormularioFechamentoMes = ref(false);

         const naoIniciado = ref([] as IConcessionariaIniciada[]);

         const selecionaAba = (concessionaria : IConcessionaria) => {
            concessionariaSelecionada.value = concessionaria;
            registroSelecionado.value = listaConsumo.value.find(it => it.idConcessionaria == concessionaria.id && !it.fechado);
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

               lst = listaConsumo.value.filter(it => it.idConcessionaria === conc.id);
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

         const fechaFormulario = () => {
            exibeFormularioInicio.value = false;
            exibeFormularioLeitura.value = false;
            exibeFormularioFechamentoMes.value = false;
            registroSelecionado.value = {} as IConsumo;
         };

         const salvaFormulario = async (registro: IConsumo) => {
            let resultado = false;
            if (registro.id) {
               resultado = await store.dispatch(acaoConsumo.ALTERA, registro);
            } else {
               const registroSemId: Partial<IConsumo> = Object.assign({}, registro);
               delete registroSemId.id;
               resultado = await store.dispatch(acaoConsumo.ADICIONA, registroSemId);
            }
            notificarSalvamento(resultado, "consumo", "o");
            if (resultado) {
               fechaFormulario();
            }
         };

         return {
            naoIniciado,
            selecionaAba,
            formatarNumero,
            listaConcessionaria,
            concessionariaSelecionada,
            listaTipo,
            registroSelecionado,
            fechaFormulario,
            salvaFormulario,
            exibeFormularioInicio,
            exibeFormularioLeitura,
            exibeFormularioFechamentoMes
         };
      }
   });
</script>

<style scoped>
</style>
