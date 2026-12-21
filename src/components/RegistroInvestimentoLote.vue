<template>
    <tr>
        <td>{{ linha.nomeCorretora }}</td>
        <td>{{ linha.nomePapel }}</td>
        <td>{{ linha.nomeMoeda }}</td>
        <td class="text-end">{{ formatarNumero(linha.quantidade, 2) }}</td>
        <td>
            <CampoDecimal
                v-model.number="valorUnitarioLocal"
                :nCasas="2"
                :min="0.01"
                :step="0.01"
                required
                @update:modelValue="mudaValorLocal"
            />
        </td>
        <td class="text-end">{{ formatarNumero(calcularValorLocal(linha), 2) }}</td>
        <td class="text-end">{{ formatarNumero(calcularValorReal(linha), 2) }}</td>
        <td class="text-end" :class="classeValor(calcularPrevia(linha).diferenca)">
            {{ formatarNumero(calcularPrevia(linha).diferenca, 2) }}
        </td>
        <td class="text-end" :class="classeValor(calcularPrevia(linha).percentual)">
            {{ formatarPercentual(calcularPrevia(linha).percentual) }}
        </td>
    </tr>
</template>

<script lang="ts">
    import { defineComponent, PropType, ref } from 'vue';
    import { ILinhaLote } from "../interfaces/ILinhaLote.ts";
    import { ICotacaoEditavel } from "../interfaces/ICotacaoEditavel.ts";
    import { IPrecoInvestimento } from "../interfaces/IPrecoInvestimento.ts";
    import {
        arredondar,
        calcularVariacaoPeriodo,
        formatarNumero,
        formatarPercentual,
        ordenarPorDataAsc
    } from "../services/calculos.ts";
    import { useStore } from '../store/index.ts';
    import CampoDecimal from "./CampoDecimal.vue";

    export default defineComponent({
        name: "RegistroInvestimentoLote",
        props: {
            linha: {
                type: Object as PropType<ILinhaLote>,
                required: true
            },
            cotacoesEditaveis: {
                type: Array as PropType<ICotacaoEditavel[]>,
                required: true
            },
            dataReferencia: {
                type: String,
                required: true
            }
        },
        components: {
            CampoDecimal
        },
        emits: ["atualizaValorLocal"],
        setup(props, { emit }) {
            const store = useStore();
            const valorUnitarioLocal = ref(props.linha.valorUnitarioLocal || 0);

            const calcularValorLocal = (linha: ILinhaLote): number =>
                arredondar(linha.quantidade * (linha.valorUnitarioLocal || 0), 2);

            const obterTaxaMoeda = (idMoeda: number): number => {
                const cot = props.cotacoesEditaveis.find((c) => c.idMoeda === idMoeda);
                return cot && cot.taxa > 0 ? cot.taxa : 1;
            };

            const calcularValorReal = (linha: ILinhaLote): number =>
                arredondar(calcularValorLocal(linha) * obterTaxaMoeda(linha.idMoeda), 2);

            const calcularPrevia = (linha: ILinhaLote) => {
                const taxa = obterTaxaMoeda(linha.idMoeda);
                const valorReal = calcularValorReal(linha);
                const historicos = ordenarPorDataAsc(
                    (store.state.historicoPreco.historicoPrecos || []).filter(
                        (h) => h.idInvestimento === linha.idInvestimento && h.data < props.dataReferencia
                    )
                );
                const anterior = historicos.length > 0 ? historicos[historicos.length - 1] : undefined;
                const movimentosInv = (store.state.movimento.movimentos || []).filter(
                    (m) => m.idInvestimento === linha.idInvestimento
                );

                const cotacoesMoeda = (store.state.historicoPreco.historicoCotacoes || [])
                    .filter((c) => c.idMoeda === linha.idMoeda && c.data !== props.dataReferencia)
                    .map((c) => ({ data: c.data, taxa: c.taxa }));
                cotacoesMoeda.push({ data: props.dataReferencia, taxa });

                return calcularVariacaoPeriodo(
                    valorReal,
                    anterior,
                    movimentosInv,
                    props.dataReferencia,
                    cotacoesMoeda,
                    taxa
                );
            };
            
            const classeValor = (valor: number): string => {
                let classe = '';
                if (valor > 0) {
                classe = 'text-success fw-semibold';
                } else if (valor < 0) {
                classe = 'text-danger fw-semibold';
                }
                return classe;
            };

            const mudaValorLocal = (): void => {
                emit("atualizaValorLocal", { 
                    idInvestimento: props.linha.idInvestimento, 
                    valorUnitarioLocal: valorUnitarioLocal.value 
                } as IPrecoInvestimento);
            };

            return ({
                calcularValorReal,
                calcularValorLocal,
                calcularPrevia,
                formatarNumero,
                formatarPercentual,
                valorUnitarioLocal,
                classeValor,
                mudaValorLocal
            });
        }
    });
</script>

<style scoped>
</style>