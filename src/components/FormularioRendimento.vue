<template>
   <form @submit.prevent="salvarRendimento">
      <div class="row g-3 mb-3">
         <div class="col-md-4">
            <label for="rd-corretora" class="form-label">Corretora / Banco:</label>
            <select id="rd-corretora" class="form-select" v-model.number="formRendimento.idCorretora" required>
               <option :value="0">Selecione</option>
               <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
            </select>
         </div>
         <div class="col-md-4">
            <label for="rd-papel" class="form-label">Papel:</label>
            <select 
               id="rd-papel" 
               class="form-select" 
               v-model.number="formRendimento.idPapel" 
               :disabled="!formRendimento.idCorretora"
               required
            >
               <option :value="0">
                  {{
                     !formRendimento.idCorretora
                        ? "Selecione uma corretora primeiro"
                        : papeisDaCorretora.length === 0
                           ? "Nenhum papel nesta corretora"
                           : "Selecione o papel..."
                  }}
               </option>
               <option v-for="p in papeisDaCorretora" :key="p.id" :value="p.id">{{ p.nome }}</option>
            </select>
         </div>
         <div class="col-md-4">
            <label for="rd-moeda" class="form-label">Moeda:</label>
            <select 
               id="rd-moeda" 
               class="form-select" 
               v-model.number="formRendimento.idMoeda" 
               :disabled="!formRendimento.idCorretora"
               required
            >
               <option :value="0">
                  {{
                     !formRendimento.idCorretora
                        ? "Selecione uma corretora primeiro"
                        : moedasDaCorretora.length === 0
                           ? "Nenhuma moeda nesta corretora"
                           : "Selecione a moeda..."
                  }}
               </option>
               <option v-for="m in moedasDaCorretora" :key="m.id" :value="m.id">{{ m.nome }}</option>
            </select>
         </div>
      </div>
      <div class="row g-3 mb-3">
         <div class="col-md-4">
            <label for="rd-data" class="form-label">Data:</label>
            <input id="rd-data" type="date" class="form-control" v-model="formRendimento.data" required />
         </div>
         <div class="col-md-4">
            <label for="rd-rendimento" class="form-label">Rendimento:</label>
            <CampoDecimal
               id="rd-rendimento"
               :step="0.01"
               :min="0.01"
               v-model="formRendimento.rendimento"
               required
            />
         </div>
         <div class="col-md-4">
            <label for="rd-imposto" class="form-label">Imposto:</label>
            <CampoDecimal
               id="rd-imposto"
               :step="0.01"
               :min="0.01"
               v-model="formRendimento.imposto"
               required
            />
         </div>
      </div>
      <div class="row g-3 mb-3">
         <div class="col-md-3">
            <label for="rd-valor" class="form-label">Valor:</label>
            <CampoDecimal
               id="rd-valor"
               v-model="formRendimento.valor"
               :disabled="true"
            />
         </div>
         <div class="col-md-9">
            <label for="rd-desc" class="form-label">Descrição:</label>
            <input
               id="rd-desc"
               type="text"
               class="form-control"
               v-model="formRendimento.descricao"
               placeholder="Ex.: Dividendos / Rendimento FII / JCP"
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
   import { defineComponent, reactive, watch, computed, PropType } from 'vue';
   import { arredondar, obterDataHoje } from "../services/calculos.ts";
   import { mensagem } from '../services/funcoes.ts';
   import { useStore } from '../store/index.ts';
   import { acaoSaldoCorretora } from '../store/actions.ts';
   import CampoDecimal from './CampoDecimal.vue';
   import { IPapel } from '../interfaces/IPapel.ts';
   import { IGenerico } from '../interfaces/IGenerico.ts';
   import { IUsuario } from '../interfaces/IUsuario.ts';

   export default defineComponent({
      name: "FormularioRendimento",
      props: {
         usuario: {
            type: {} as PropType<IUsuario>,
            required: true
         },
         corretoras: {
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
         const formRendimento = reactive({
            idCorretora: 0,
            idPapel: 0,
            idMoeda: 0,
            tipo: 'DIVIDENDO',
            data: obterDataHoje(),
            rendimento: 0,
            imposto: 0,
            valor: 0,
            descricao: ''
         });

         const investimentos = computed(() => store.state.investimento.investimentos || []);
         const moedas = computed(() => store.state.moeda.moedas || []);
         const papeis = computed(() => store.state.papel.papeis || []);

         const papeisDaCorretora = computed<IPapel[]>(() => {
            const idCorretoraSelecionada = Number(formRendimento.idCorretora);
            let retorno : IPapel[] = [];

            if (idCorretoraSelecionada) {
               const idsPapeisUnicos = investimentos.value.filter(it => it.idCorretora === idCorretoraSelecionada).map(op => op.idPapel);
               retorno.push(...papeis.value.filter((p) => idsPapeisUnicos.includes(p.id)));
            }

            return(retorno);
         });

         const moedasDaCorretora = computed<IGenerico[]>(() => {
            const idCorretoraSelecionada = Number(formRendimento.idCorretora);
            let retorno : IGenerico[] = [];

            if (idCorretoraSelecionada) {
               const idsMoedasUnicos = investimentos.value.filter(it => it.idCorretora === idCorretoraSelecionada).map(op => op.idMoeda);
               retorno.push(...moedas.value.filter((p) => idsMoedasUnicos.includes(p.id)));
            }

            return(retorno);
         });

         const salvarRendimento = async () => {
            if (!formRendimento.idCorretora || !formRendimento.idPapel || !formRendimento.idMoeda || !formRendimento.data || formRendimento.valor <= 0) {
               mensagem("Atenção", "Campos obrigatórios", "Informe corretora, papel, moeda, data e valor maior que zero.");
            } else {
               const desc = formRendimento.descricao.trim() !== ""
                  ? formRendimento.descricao.trim()
                  : 'Rendimento';

               const ok = await store.dispatch(acaoSaldoCorretora.ADICIONA, {
                  idCorretora: formRendimento.idCorretora,
                  idPapel: formRendimento.idPapel,
                  idMoeda: formRendimento.idMoeda,
                  idUsuario: props.usuario?.id,
                  tipo: formRendimento.tipo,
                  data: formRendimento.data,
                  rendimento: arredondar(formRendimento.valor, 2),
                  imposto: arredondar(formRendimento.valor, 2),
                  valor: arredondar(formRendimento.valor, 2),
                  descricao: desc
               });

               if (ok) {
                  mensagem("Sucesso", "Caixa atualizado", "Rendimento registrado com sucesso!");
                  formRendimento.valor = 0;
                  formRendimento.rendimento = 0;
                  formRendimento.imposto = 0;
                  formRendimento.idPapel = -1;
                  formRendimento.idMoeda = -1;
                  formRendimento.descricao = '';
               } else {
                  mensagem("Falha", "Erro ao lançar", "Não foi possível registrar o rendimento.");
               }
            }
         };
         
         const fechar = (): void => {
            emit("fechar");
         };

         watch(
            () => formRendimento.idCorretora,
            (novaCorretora) => {
               formRendimento.idPapel = (novaCorretora && papeisDaCorretora.value.length === 1
                                          ? papeisDaCorretora.value[0].id
                                          : 0
                                       );
               formRendimento.idMoeda = (novaCorretora && moedasDaCorretora.value.length === 1
                                          ? moedasDaCorretora.value[0].id
                                          : 0
                                       );
            }
         );

         watch(
            () => formRendimento.idPapel,
            (novoPapel) => {
               if (novoPapel && formRendimento.idCorretora) {
                  const inv = investimentos.value.find(
                     (it) => it.idCorretora === Number(formRendimento.idCorretora) && it.idPapel === Number(novoPapel)
                  );
                  if (inv?.idMoeda) {
                     formRendimento.idMoeda = inv.idMoeda;
                  }
               }
            }
         );

         watch(
            () => formRendimento.rendimento,
            (novoValor) => {
               formRendimento.valor = novoValor - formRendimento.imposto;
            }
         );

         watch(
            () => formRendimento.imposto,
            (novoValor) => {
               formRendimento.valor = formRendimento.rendimento - novoValor;
            }
         );

         return({
            formRendimento,
            papeisDaCorretora,
            moedasDaCorretora,
            salvarRendimento,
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