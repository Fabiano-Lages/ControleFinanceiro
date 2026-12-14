<template>
   <form  @submit.prevent="salvarAporte">
      <div class="row g-3 mb-3">
         <div class="col-md-4">
            <label for="cx-tipo" class="form-label">Tipo:</label>
            <select id="cx-tipo" class="form-select" v-model="formAporte.tipo" required>
               <option value="APORTE">Aporte Manual (+)</option>
               <option value="RETIRADA">Retirada Manual (-)</option>
            </select>
         </div>
         <div class="col-md-4">
            <label for="cx-corretora" class="form-label">Corretora / Banco:</label>
            <select id="cx-corretora" class="form-select" v-model.number="formAporte.idCorretora" required>
               <option :value="0">Selecione</option>
               <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
            </select>
         </div>
         <div class="col-md-4">
            <label for="cx-moeda" class="form-label">Moeda:</label>
            <select id="cx-moeda" class="form-select" v-model.number="formAporte.idMoeda" required>
               <option :value="0">Selecione</option>
               <option v-for="m in moedas" :key="m.id" :value="m.id">{{ m.nome }}</option>
            </select>
         </div>
      </div>
      <div class="row g-3 mb-3">
         <div class="col-md-3">
            <label for="cx-data" class="form-label">Data:</label>
            <input id="cx-data" type="date" class="form-control" v-model="formAporte.data" required />
         </div>
         <div class="col-md-3">
            <label for="cx-valor" class="form-label">Valor:</label>
            <CampoDecimal
               id="cx-valor"
               :step="0.01"
               :min="0.01"
               v-model="formAporte.valor"
               required
            />
         </div>
         <div class="col-md-6">
            <label for="cx-desc" class="form-label">Descrição:</label>
            <input
               id="cx-desc"
               type="text"
               class="form-control"
               v-model="formAporte.descricao"
               placeholder="Ex.: Aporte mensal / Saque"
            />
         </div>
      </div>
      <div class="modal-rodape">
         <button type="submit" class="btn btn-success">Registrar</button>
         <button type="button" class="btn btn-secondary" @click="fechar">Fechar</button>
      </div>
   </form>
</template>

<script lang="ts">
   import { defineComponent, PropType, reactive } from 'vue';
   import { IGenerico } from '../interfaces/IGenerico.ts';
   import { IUsuario } from '../interfaces/IUsuario.ts';
   import { mensagem } from '../services/funcoes.ts';
   import { arredondar, obterDataHoje } from '../services/calculos.ts';
   import { acaoSaldoCorretora } from '../store/actions.ts';
   import { useStore } from '../store/index.ts';
   import CampoDecimal from './CampoDecimal.vue';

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
         }
      },
      components: {
         CampoDecimal
      },
      emits: ["fechar"],
      setup(props, {emit}) {
         const store = useStore();

         const formAporte = reactive({
            tipo: 'APORTE' as 'APORTE' | 'RETIRADA',
            idCorretora: 0,
            idMoeda: 0,
            data: obterDataHoje(),
            valor: 0,
            descricao: ''
         });

         const salvarAporte = async (): Promise<void> => {
            if (!formAporte.idCorretora || !formAporte.idMoeda || !formAporte.data || formAporte.valor <= 0) {
               mensagem("Atenção", "Campos obrigatórios", "Informe corretora, moeda, data e valor maior que zero.");
            } else {
               const sinal = formAporte.tipo === 'APORTE' ? 1 : -1;
               const desc = formAporte.descricao.trim() !== ""
                  ? formAporte.descricao.trim()
                  : (formAporte.tipo === 'APORTE' ? 'Aporte manual' : 'Retirada manual');

               const ok = await store.dispatch(acaoSaldoCorretora.ADICIONA, {
                  idCorretora: formAporte.idCorretora,
                  idMoeda: formAporte.idMoeda,
                  idUsuario: props.usuario?.id,
                  data: formAporte.data,
                  tipo: formAporte.tipo,
                  valor: arredondar(formAporte.valor * sinal, 2),
                  descricao: desc
               });

               if (ok) {
                  mensagem("Sucesso", "Caixa atualizado", "Lançamento registrado com sucesso!");
                  formAporte.valor = 0;
                  formAporte.descricao = '';
               } else {
                  mensagem("Falha", "Erro ao lançar", "Não foi possível registrar o lançamento.");
               }
            }
         };

         const fechar = () => {
            emit("fechar");
         };

         return({
            formAporte,
            salvarAporte,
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