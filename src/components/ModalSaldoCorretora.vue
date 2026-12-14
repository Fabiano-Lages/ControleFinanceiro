<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa modal-largo">
         <div class="modal-cabecalho">
            <h3>Caixa das Corretoras e Bancos</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <ul class="nav nav-tabs mb-3">
            <li class="nav-item active">
               {{ titulo }}
            </li>
         </ul>

         <FormularioRendimento
            :usuario="usuario"
            :corretoras="corretoras"
            :moedas="moedas"
            v-if="usuario && abaInicial === 'Rendimento'" 
            @fechar="fechar"
         />

         <FormularioAporte 
            :corretoras="corretoras"
            :moedas="moedas"
            :usuario="usuario"
            @fechar="fechar"
            v-else-if="usuario && abaInicial === 'Aporte'"
         />

         <FormularioTransferencia 
            :corretoras="corretoras"
            :lancamentos="lancamentos"
            :moedas="moedas"
            :usuario="usuario"
            @fechar="fechar"
            v-else-if="usuario && abaInicial === 'Transferência'"
         />

         <PainelExtratoCorretora
            :corretoras="corretoras"
            :lancamentos="lancamentos"
            :usuario="usuario"
            :moedas="moedas"
            v-if="usuario && abaInicial === 'Extrato'" 
            @fechar="fechar"
         />
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, PropType } from "vue";
   import { useStore } from "../store/index.ts";
   import FormularioRendimento from "./FormularioRendimento.vue";
   import FormularioAporte from "./FormularioAporte.vue";
   import FormularioTransferencia from "./FormularioTransferencia.vue";
   import PainelExtratoCorretora from "./PainelExtratoCorretora.vue";
   import { AbaSaldoCorretora, TITULO_ABAS_SALDO_CORRETORA, ABAS_SALDO_CORRETORA } from "../interfaces/ISaldoCorretora.ts";

   export default defineComponent({
      name: "ModalSaldoCorretora",
      props: {
         abaInicial: {
            type: String as PropType<AbaSaldoCorretora>,
            default: 'aporte'
         }
      },
      components: {
         FormularioRendimento,
         FormularioAporte,
         FormularioTransferencia,
         PainelExtratoCorretora
      },
      emits: ["fechar"],
      setup(props, { emit }) {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);

         const titulo = TITULO_ABAS_SALDO_CORRETORA[ABAS_SALDO_CORRETORA.findIndex(it => it === props.abaInicial)];
         
         const corretoras = computed(() => store.state.corretora.corretoras || []);
         const moedas = computed(() => store.state.moeda.moedas || []);
         const lancamentos = computed(() => store.state.saldoCorretora.lancamentos || []);

         const fechar = (): void => {
            emit("fechar");
         };

         return {
            titulo,
            corretoras,
            moedas,
            lancamentos,
            fechar,
            usuario
         };
      }
   });
</script>

<style scoped>
   .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.65);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1050;
   }

   .modal-caixa {
      background: #333;
      color: #f5f5f5;
      border: 1px solid #555;
      border-radius: 8px;
      padding: 20px 24px;
      width: 96%;
      max-width: 880px;
   }

   .modal-cabecalho {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
      border-bottom: 1px solid #555;
      padding-bottom: 8px;
   }

   .modal-cabecalho h3 {
      margin: 0;
      font-size: 1.2rem;
   }

   .nav-tabs .nav-link {
      color: #ccc;
      background: transparent;
      border-color: transparent;
   }

   .nav-tabs .nav-link.active {
      color: #fff;
      background: #444;
      border-color: #555 #555 #444;
   }
</style>