<template>
   <form  @submit.prevent="salvarTransferencia">
      <div class="row g-3 mb-3 align-items-baseline">
         <div class="col-md-4">
            <label for="tr-origem" class="form-label">Corretora / Banco Origem:</label>
            <select id="tr-origem" class="form-select" v-model.number="formTransf.idCorretoraOrigem" required>
               <option :value="0">Selecione</option>
               <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
            </select>
         </div>
         <div class="col-md-4">
            <label for="tr-destino" class="form-label">Corretora / Banco Destino:</label>
            <select id="tr-destino" class="form-select" v-model.number="formTransf.idCorretoraDestino" required>
               <option :value="0">Selecione</option>
               <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
            </select>
         </div>
         <div class="col-md-4">
            <label for="tr-moeda" class="form-label">Moeda:</label>
            <select id="tr-moeda" class="form-select" v-model.number="formTransf.idMoeda" required>
               <option :value="0">Selecione</option>
               <option v-for="m in moedas" :key="m.id" :value="m.id">{{ m.nome }}</option>
            </select>
         </div>
      </div>
      <div class="row g-3 mb-3">
         <div class="col-md-3">
            <label for="tr-data" class="form-label">Data:</label>
            <input id="tr-data" type="date" class="form-control" v-model="formTransf.data" required />
         </div>
         <div class="col-md-3">
            <label for="tr-valor" class="form-label">Valor:</label>
            <CampoDecimal
               id="tr-valor"
               :step="0.01"
               :min="0.01"
               v-model="formTransf.valor"
               required
            />
         </div>
         <div class="col-md-6">
            <label for="tr-desc" class="form-label">Descrição:</label>
            <input
               id="tr-desc"
               type="text"
               class="form-control"
               v-model="formTransf.descricao"
               placeholder="Ex.: TED para corretora"
            />
         </div>
      </div>
      <div class="alert alert-secondary py-2 px-3 mb-3">
         Saldo atual na origem ({{ nomeMoedaTransf }}):
         <strong>{{ formatarNumero(saldoOrigem, 2) }}</strong>
      </div>
      <div class="modal-rodape">
         <button type="submit" class="btn btn-primary">Transferir</button>
         <button type="button" class="btn btn-secondary" @click="fechar">Fechar</button>
      </div>
   </form>
</template>

<script lang="ts">
   import { defineComponent, PropType, reactive, computed } from 'vue';
   import { IGenerico } from '../interfaces/IGenerico.ts';
   import { IUsuario } from '../interfaces/IUsuario.ts';
   import { mensagem } from '../services/funcoes.ts';
   import { arredondar, obterDataHoje, formatarNumero } from '../services/calculos.ts';
   import { acaoSaldoCorretora } from '../store/actions.ts';
   import { useStore } from '../store/index.ts';
   import CampoDecimal from './CampoDecimal.vue';
   import { ISaldoCorretora } from '../interfaces/ISaldoCorretora.ts';

   export default defineComponent({
      name: "FormularioAporte",
      props: {
         usuario: {
            type: {} as PropType<IUsuario>,
            required: true
         },
         corretoras: {
            type: Array as PropType<IGenerico[]>,
            required: true
         },
         moedas: {
            type: Array as PropType<IGenerico[]>,
            required: true
         },
         lancamentos: {
            type: Array as PropType<ISaldoCorretora[]>,
            required: true
         }
      },
      components: {
         CampoDecimal
      },
      emits: ["fechar"],
      setup(props, {emit}) {
         const store = useStore();

         const formTransf = reactive({
            idCorretoraOrigem: 0,
            idCorretoraDestino: 0,
            idMoeda: 0,
            data: obterDataHoje(),
            valor: 0,
            descricao: ''
         });

         const nomeMoedaTransf = computed(() => nomeMoeda(formTransf.idMoeda));

         const nomeMoeda = (id: number): string => {
            const item = props.moedas.find((m) => m.id === id);
            return item ? item.nome : "-";
         };

         const saldoOrigem = computed(() => {
            let soma = 0;
            if (formTransf.idCorretoraOrigem && formTransf.idMoeda) {
               for (const l of props.lancamentos) {
                  if (l.idCorretora === formTransf.idCorretoraOrigem && l.idMoeda === formTransf.idMoeda) {
                     soma = arredondar(soma + l.valor, 2);
                  }
               }
            }
            return soma;
         });

         const salvarTransferencia = async (): Promise<void> => {
            if (!formTransf.idCorretoraOrigem || !formTransf.idCorretoraDestino || !formTransf.idMoeda || !formTransf.data || formTransf.valor <= 0) {
               mensagem("Atenção", "Campos obrigatórios", "Preencha origem, destino, moeda, data e valor.");
            } else {
               const res = await store.dispatch(acaoSaldoCorretora.TRANSFERIR, { ...formTransf });
               if (res.sucesso) {
                  mensagem("Sucesso", "Transferência realizada", "Saldos de origem e destino atualizados!");
                  formTransf.valor = 0;
                  formTransf.descricao = '';
               } else if (res.bloqueado) {
                  mensagem("Atenção", "Transferência inválida", res.mensagem || "Verifique os dados informados.");
               } else {
                  mensagem("Falha", "Erro na transferência", res.mensagem || "Erro ao transferir.");
               }
            }
         };

         const fechar = () => {
            emit("fechar");
         };

         return({
            formTransf,
            formatarNumero,
            nomeMoedaTransf,
            saldoOrigem,
            salvarTransferencia,
            fechar
         });
      }
   });
</script>

<style scoped>
   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 16px;
   }
</style>