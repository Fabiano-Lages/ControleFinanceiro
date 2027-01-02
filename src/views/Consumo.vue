<template>
   <div class="principal">
      <header>
         <TituloListas valor="Consumo" />
      </header>
      <ControleConsumo
         :lista="listaConcessionaria"
         :idAbaSelecionado="concessionariaSelecionada?.id ?? 0"
         :iniciado="iniciado"
         :registroSelecionado="registroSelecionado"
         @selecionaAba="selecionaAba"
         @iniciaControle="exibeFormularioInicio = true"
         @editarControle="exibeFormularioInicio = true"
         @excluirControle="excluir"
         @marcaLeitura="exibeFormularioLeitura = true"
         @valorMinimo="exibeFormularioValorMinimo = true"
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
         :registro="registroSelecionado"
         @fechaFormulario="fechaFormulario"
         @salvarRegistro="salvaFormulario"
      />

      <ModalValorMinimo 
         v-if="exibeFormularioValorMinimo && registroSelecionado" 
         :concessionaria="concessionariaSelecionada"
         :registro="registroSelecionado"
         @fechaFormulario="fechaFormulario"
         @salvarValorMinimo="salvaFormulario"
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
         @salvarLeitura="salvaFormularioMes"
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
      diasEntreDatas
   } from "../services/calculos.ts";
   import { mensagem, notificarSalvamento } from "../services/funcoes.ts";
   import TituloListas from "../components/TituloListas.vue";
   import { IConsumo } from "../interfaces/IConsumo.ts";
   import PainelConcessionaria from "../components/Consumo/PainelConcessionaria.vue";
   import ControleConsumo from "../components/Consumo/ControleConsumo.vue";
   import ModalInicioConsumo from "../components/Consumo/ModalInicioConsumo.vue";
   import { IConcessionaria } from "../interfaces/IConcessionaria.ts";
   import ModalLeituraConsumo from "../components/Consumo/ModalLeituraConsumo.vue";
   import ModalFechaMesConsumo from "../components/Consumo/ModalFechaMesConsumo.vue";
   import ModalValorMinimo from "../components/Consumo/ModalValorMinimo.vue";

   export interface IConcessionariaIniciada {
      idConcessionaria: number,
      valor : boolean
   }

   export default defineComponent({
      name: "Consumo",
      components: {
         TituloListas,
         ControleConsumo,
         PainelConcessionaria,
         ModalInicioConsumo,
         ModalLeituraConsumo,
         ModalFechaMesConsumo,
         ModalValorMinimo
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
         const exibeFormularioValorMinimo = ref(false);
         const exibeFormularioFechamentoMes = ref(false);

         const iniciado = ref([] as IConcessionariaIniciada[]);

         const selecionaAba = (concessionaria : IConcessionaria) => {
            concessionariaSelecionada.value = concessionaria;
            registroSelecionado.value = listaConsumo.value.find(it => it.idConcessionaria == concessionaria.id && !it.fechado);
            const aux = iniciado.value.find(it => it.idConcessionaria == concessionaria.id);
            if(aux) {
               aux.valor = registroSelecionado.value != null;
            }
         };

         const montaEstadoInicialAbas = () => {
            iniciado.value = listaConcessionaria.value.map(conc => ({
               idConcessionaria: conc.id,
               valor: listaConsumo.value.some(it => it.idConcessionaria === conc.id && !it.fechado)
            }));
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

         if(!listaConcessionaria.value || !listaConcessionaria.value.length || !listaTipo.value.length) {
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
            exibeFormularioValorMinimo.value = false;
         };

         const excluir = async () => {
            if(registroSelecionado.value && window.confirm(`Confirma a exclusão deste controle de ${concessionariaSelecionada.value?.nome}?`)) {
               const resultado = await store.dispatch(acaoConsumo.EXCLUI, registroSelecionado.value.id);
               if(resultado) {
                  mensagem("Sucesso", "Controle removido", "Controle removido com sucesso");
                  selecionaAba(concessionariaSelecionada.value);
               }
            }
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
               selecionaAba(concessionariaSelecionada.value);
            }
         };

         const salvaFormularioMes = async ({ registro, novaData, continua }: { registro: IConsumo; novaData: Date, continua: boolean }) => {
            let resultado = false;
            const registroFechado: IConsumo = {
               ...registro,
               fechado: true
            };

            resultado = await store.dispatch(acaoConsumo.ALTERA, registroFechado);

            if (resultado && continua) {
               const novoRegistro: Partial<IConsumo> = {
                  idConcessionaria: registro.idConcessionaria,
                  idTipo: registro.idTipo,
                  idUsuario: registro.idUsuario,
                  minimo: registro.minimo,
                  valorUnitario: registro.valorUnitario,
                  desconto: 0,
                  anterior: registro.data,
                  data: registro.data,
                  proxima: novaData,
                  inicio: registro.leitura,
                  leitura: registro.leitura,
                  dias: 0,
                  consumo: 0,
                  diasFaltante: diasEntreDatas(registro.data, novaData),
                  taxaDiaria: 0,
                  consumoPrevisto: registro.minimo,
                  totalEstimado: registro.minimo,
                  total: registro.minimo * registro.valorUnitario,
                  fechado: false
               };

               resultado = await store.dispatch(acaoConsumo.ADICIONA, novoRegistro);
            }

            notificarSalvamento(resultado, "consumo", "o");

            if (resultado) {
               fechaFormulario();
               selecionaAba(concessionariaSelecionada.value);
            }
         };

         return {
            iniciado,
            selecionaAba,
            formatarNumero,
            listaConcessionaria,
            concessionariaSelecionada,
            listaTipo,
            registroSelecionado,
            fechaFormulario,
            excluir,
            salvaFormulario,
            salvaFormularioMes,
            exibeFormularioInicio,
            exibeFormularioLeitura,
            exibeFormularioFechamentoMes,
            exibeFormularioValorMinimo
         };
      }
   });
</script>

<style scoped>
</style>
