<template>
   <input
     :id="id"
     type="number"
     :step="step"
     :min="min"
     :max="max"
     class="form-control form-control-sm text-end"
     :value="textoFormatado"
     @input="aoDigitar"
     @blur="aoSair"
   />
 </template>
 
 <script lang="ts">
   import { defineComponent, ref, watch } from 'vue';
   
   export default defineComponent({
      name: 'CampoDecimal',
      props: {
         id: {
            type: String
         },
         step: {
            type: Number,
            required: true
         },
         min: {
            type: Number,
            default: undefined
         },
         max: {
            type: Number,
            default: undefined
         },
         modelValue: {
            type: Number,
            required: true
         },
         nCasas: {
            type: Number,
            default: 2
         }
      },
      emits: ['update:modelValue'],
      setup(props, {emit}) {
         const formatarMin2Casas = (num: number): string => {
            let retorno = '0.00';
            if (!isNaN(num)) {
               retorno = num.toString();
               const partes = String(num).split('.');
               if (!partes[1] || partes[1].length < props.nCasas) {
                  retorno = num.toFixed(props.nCasas);
               }
            }

            return (retorno);
         };

         const textoFormatado = ref(formatarMin2Casas(props.modelValue));
   
         watch(() => props.modelValue, (novoValor) => {
            if (Number(textoFormatado.value) !== novoValor) {
               textoFormatado.value = formatarMin2Casas(novoValor);
            }
         });
         
         const aoDigitar = (event: Event) => {
            const raw = (event.target as HTMLInputElement).value;
            textoFormatado.value = raw;
            emit('update:modelValue', raw === '' ? 0 : Number(raw));
         };
         
         const aoSair = () => {
            textoFormatado.value = formatarMin2Casas(props.modelValue);
         };

         return( 
            {
               textoFormatado,
               aoDigitar,
               aoSair
            }
         );
      }
   });
 </script>