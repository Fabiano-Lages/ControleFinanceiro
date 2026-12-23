<template>
    <tr>
        <td>{{ linha.nomeCorretora }}</td>
        <td class="papel">{{ linha.nomePapel }}</td>
        <td>{{ nomeMoeda }}</td>
        <td class="text-end">{{ formatarNumero(linha.quantidade, 2) }}</td>
        <td class="text-end">
            {{ valorUnitario }}
            <i v-if="positivo" class="bi bi-arrow-up positivo"></i>
            <i v-else-if="negativo" class="bi bi-arrow-down negativo"></i>
            <i v-else class="bi bi-dash neutro"></i>
        </td>
        <td>
            <CampoDecimal
                v-model.number="valorUnitarioLocal"
                :nCasas="2"
                :step="0.01"
                required
                @update:modelValue="mudaValorLocal"
            />
        </td>
        <td class="text-end">{{ formatarNumero(calcularValorLocal(linha), 2) }}</td>
        <td class="text-end">{{ formatarNumero(calcularValorReal(linha), 2) }}</td>
        <td class="text-end diferenca" :class="classeValor(calcularPrevia(linha).diferenca)">
            {{ formatarNumero(calcularPrevia(linha).diferenca, 2) }}
        </td>
        <td class="text-end percDiferenca" :class="classeValor(calcularPrevia(linha).percentual)">
            {{ formatarPercentual(calcularPrevia(linha).percentual) }}
        </td>
    </tr>
</template>

<script lang="ts">
    import { defineComponent, PropType, ref, watch, computed } from 'vue';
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
            const valorUnitario = computed(() => formatarNumero(props.linha.valorUnitarioInicial || 0, 4));
            const nomeMoeda = ref(props.linha.nomeMoeda || '');
            const positivo = ref(false);
            const negativo = ref(false);

            if(nomeMoeda.value.indexOf('-') > -1) {
                nomeMoeda.value = nomeMoeda.value.split('-')[1].trim();
            }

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

            const atualizaSinal = () => {
                positivo.value = valorUnitarioLocal.value > Number(valorUnitario.value.replace(/\./g, '').replace(',', '.'));
                negativo.value = valorUnitarioLocal.value < Number(valorUnitario.value.replace(/\./g, '').replace(',', '.'));
            };

            const mudaValorLocal = (): void => {
                atualizaSinal();
                emit("atualizaValorLocal", { 
                    idInvestimento: props.linha.idInvestimento, 
                    valorUnitarioLocal: valorUnitarioLocal.value 
                } as IPrecoInvestimento);
            };

            watch(() => props.linha.valorUnitarioLocal, (newValue) => {
                valorUnitarioLocal.value = newValue || 0;
                atualizaSinal();
            });

            return ({
                calcularValorReal,
                calcularValorLocal,
                calcularPrevia,
                formatarNumero,
                formatarPercentual,
                valorUnitarioLocal,
                valorUnitario,
                nomeMoeda,
                classeValor,
                mudaValorLocal,
                positivo,
                negativo
            });
        }
    });
</script>

<style scoped>
    .positivo {
        color: green;
    }
    .negativo {
        color: red;
    }
    .neutro {
        color: gray;
    }
    .papel {
        width: 150px;
    }
    .diferenca {
        width: 90px;   
        min-width: 90px;
        max-width: 90px;
    }
    .percDiferenca {
        width: 50px;
        min-width: 50px;
        max-width: 50px;
    }
</style>