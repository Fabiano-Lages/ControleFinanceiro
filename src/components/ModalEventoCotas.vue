<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>{{ tituloModal }}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <div class="info-ativo mb-3">
            <div><strong>Corretora:</strong> {{ nomeCorretora }}</div>
            <div><strong>Papel:</strong> {{ nomePapel }} ({{ nomeMoeda }})</div>
            <div><strong>Qtd. Atual:</strong> {{ formatarNumero(investimento.quantidade, 4) }}</div>
            <div><strong>Preço Médio Atual:</strong> {{ formatarNumero(investimento.custoMedio, 4) }}</div>
            <div class="col-span-2">
               <strong>Valor Total Atual ({{ nomeMoeda }}):</strong>
               {{ formatarNumero(valorTotalAtual, 2) }}
            </div>
         </div>

         <form @submit.prevent="salvar">
            <div class="row g-2 mb-3">
               <div class="col-12 col-sm-4">
                  <label for="ev-data" class="form-label">Data do Evento:</label>
                  <input id="ev-data" type="date" class="form-control" v-model="form.data" required />
               </div>
               <div class="col-6 col-sm-4">
                  <label for="ev-de" class="form-label">Proporção De:</label>
                  <input
                     id="ev-de"
                     type="number"
                     step="0.0001"
                     min="0.0001"
                     class="form-control"
                     v-model.number="form.de"
                     required
                  />
               </div>
               <div class="col-6 col-sm-4">
                  <label for="ev-para" class="form-label">Proporção Para:</label>
                  <input
                     id="ev-para"
                     type="number"
                     step="0.0001"
                     min="0.0001"
                     class="form-control"
                     v-model.number="form.para"
                     required
                  />
               </div>
            </div>

            <div class="mb-3">
               <label for="ev-desc" class="form-label">Descrição / Observação (opcional):</label>
               <input
                  id="ev-desc"
                  type="text"
                  class="form-control"
                  v-model="form.descricao"
                  :placeholder="placeholderDescricao"
               />
            </div>

            <div class="previa-box mb-3">
               <div class="previa-titulo">Prévia em tempo real (Fator: {{ formatarNumero(previa.fator, 4) }}x)</div>
               <div class="previa-grid">
                  <div>
                     <span class="rotulo">Nova Quantidade:</span>
                     <strong>{{ formatarNumero(previa.novaQuantidade, 4) }}</strong>
                  </div>
                  <div>
                     <span class="rotulo">Novo Preço Médio:</span>
                     <strong>{{ formatarNumero(previa.novoCustoMedio, 4) }}</strong>
                  </div>
                  <div>
                     <span class="rotulo">Valor Total Estimado:</span>
                     <strong>{{ formatarNumero(previa.valorTotal, 2) }}</strong>
                  </div>
               </div>
            </div>

            <div class="modal-rodape">
               <button type="submit" class="btn btn-primary">Confirmar {{ rotuloBotao }}</button>
               <button type="button" class="btn btn-secondary" @click="fechar">Cancelar</button>
            </div>
         </form>
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, PropType, reactive } from "vue";
   import { useStore } from "../store/index.ts";
   import { IInvestimento } from "../interfaces/IInvestimento.ts";
   import {
      arredondar,
      calcularPreviaEventoCotas,
      formatarNumero,
      obterDataHoje
   } from "../services/calculos.ts";
   import { acaoMovimento } from "../store/actions.ts";
   import { mensagem } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ModalEventoCotas",
      props: {
         investimento: {
            type: Object as PropType<IInvestimento>,
            required: true
         },
         tipoEvento: {
            type: String as PropType<'D' | 'G'>,
            required: true
         }
      },
      emits: ["fechar", "salvo"],
      setup(props, { emit }) {
         const store = useStore();

         const nomeCorretora = computed(() => {
            const item = store.state.corretora.corretoras.find((c) => c.id === props.investimento.idCorretora);
            return item ? item.nome : "-";
         });

         const nomePapel = computed(() => {
            const item = store.state.papel.papeis.find((p) => p.id === props.investimento.idPapel);
            return item ? item.nome : "-";
         });

         const nomeMoeda = computed(() => {
            const item = store.state.moeda.moedas.find((m) => m.id === props.investimento.idMoeda);
            return item ? item.nome : "-";
         });

         const valorTotalAtual = computed(() =>
            arredondar(props.investimento.quantidade * props.investimento.custoMedio, 2)
         );

         const form = reactive({
            data: obterDataHoje(),
            de: props.tipoEvento === 'D' ? 1 : 10,
            para: props.tipoEvento === 'D' ? 10 : 1,
            descricao: ''
         });

         const tituloModal = computed(() =>
            props.tipoEvento === 'D'
               ? 'Desdobramento (Split) de Cotas'
               : 'Grupamento (Inplit) de Cotas'
         );

         const rotuloBotao = computed(() =>
            props.tipoEvento === 'D' ? 'Desdobramento' : 'Grupamento'
         );

         const placeholderDescricao = computed(() =>
            `${rotuloBotao.value} ${form.de || 0}:${form.para || 0}`
         );

         const previa = computed(() =>
            calcularPreviaEventoCotas(
               props.investimento.quantidade,
               props.investimento.custoMedio,
               form.de || 0,
               form.para || 0
            )
         );

         const fechar = (): void => {
            emit("fechar");
         };

         const salvar = async (): Promise<void> => {
            if (!form.data || form.de <= 0 || form.para <= 0) {
               mensagem("Atenção", "Dados inválidos", "Informe data e proporção maiores que zero.");
            } else if (props.tipoEvento === 'D' && form.para <= form.de) {
               mensagem("Atenção", "Proporção inválida", "No desdobramento, o campo 'Para' deve ser maior que 'De'.");
            } else if (props.tipoEvento === 'G' && form.de <= form.para) {
               mensagem("Atenção", "Proporção inválida", "No grupamento, o campo 'De' deve ser maior que 'Para'.");
            } else {
               const resultado = await store.dispatch(acaoMovimento.EVENTO_COTAS, {
                  idInvestimento: props.investimento.id,
                  tipo: props.tipoEvento,
                  data: form.data,
                  de: form.de,
                  para: form.para,
                  descricao: form.descricao
               });

               if (resultado.sucesso) {
                  mensagem(
                     "Sucesso",
                     `${rotuloBotao.value} registrado`,
                     resultado.mensagem || "Quantidade e preço médio atualizados com sucesso!"
                  );
                  emit("salvo");
               } else if (resultado.bloqueado) {
                  mensagem("Atenção", "Operação bloqueada", resultado.mensagem || "Não foi possível aplicar o evento.");
               } else {
                  mensagem("Falha", "Erro no evento", resultado.mensagem || "Ocorreu um erro ao registrar o evento.");
               }
            }
         };

         return {
            nomeCorretora,
            nomePapel,
            nomeMoeda,
            valorTotalAtual,
            form,
            tituloModal,
            rotuloBotao,
            placeholderDescricao,
            previa,
            formatarNumero,
            fechar,
            salvar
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
      width: 95%;
      max-width: 560px;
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
      font-size: 1.25rem;
   }

   .info-ativo {
      background: #242424;
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 0.9rem;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px 12px;
   }

   .col-span-2 {
      grid-column: span 2;
   }

   .previa-box {
      background: #242424;
      border: 1px solid #555;
      border-radius: 6px;
      padding: 10px 12px;
   }

   .previa-titulo {
      font-size: 0.85rem;
      color: #adb5bd;
      margin-bottom: 6px;
      font-weight: 600;
   }

   .previa-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      font-size: 0.9rem;
   }

   .previa-grid .rotulo {
      display: block;
      font-size: 0.78rem;
      color: #ccc;
   }

   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
   }
</style>
