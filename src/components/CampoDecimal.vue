<template>
   <div class="d-flex align-items-center">
      <input
         ref="inputRef"
         :id="id"
         type="text"
         inputmode="decimal"
         autocomplete="off"
         class="form-control text-end"
         :value="textoFormatado"
         :disabled="disabled"
         :required="required"
         @focus="aoFocar"
         @keydown="aoPressionarTecla"
         @input="aoDigitar"
         @paste="aoColar"
         @wheel="aoRolarMouse"
         @blur="aoSair"
      />
      <i v-if="!disabled" class="bi bi-arrow-up" :title="`aumentar ${step}`" @click="ajustar(step)"></i>
      <i v-if="!disabled" class="bi bi-arrow-down" :title="`diminuir ${step}`" @click="ajustar(-step)"></i>
   </div>
 </template>
 
 <script lang="ts">
   import { defineComponent, ref, watch } from 'vue';
   import { arredondar, formatarNumero } from '../services/calculos.ts';
   
   export default defineComponent({
      name: 'CampoDecimal',
      props: {
         id: {
            type: String,
            default: undefined
         },
         step: {
            type: Number,
            default: 0.01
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
         },
         disabled: {
            type: Boolean,
            default: false
         },
         required: {
            type: Boolean,
            default: false
         }
      },
      emits: ['update:modelValue'],
      setup(props, {emit}) {
         const inputRef = ref<HTMLInputElement | null>(null);
         const emFoco = ref(false);
         const textoFormatado = ref(formatarNumero(props.modelValue, props.nCasas));
   
         const permiteNegativo = (): boolean => props.min === undefined || props.min < 0;

         const parseNumeroPtBr = (valor: string): number => {
            let limpo = valor.trim().replace(/\s/g, "");
            if (limpo === "" || limpo === "-" || limpo === "," || limpo === ".") {
               return 0;
            }

            // Se tiver vírgula, assume padrão pt-BR (ponto = milhar, vírgula = decimal)
            if (limpo.includes(",")) {
               limpo = limpo.replace(/\./g, "").replace(",", ".");
            }

            const num = Number(limpo);
            return Number.isFinite(num) ? num : 0;
         };

         const limitarAoIntervalo = (valor: number): number => {
            let resultado = arredondar(valor, props.nCasas);

            if (props.min !== undefined && resultado < props.min) {
               resultado = props.min;
            }
            if (props.max !== undefined && resultado > props.max) {
               resultado = props.max;
            }

            return resultado;
         };

         const validarNativo = (valor: number): void => {
            const el = inputRef.value;
            if (el) {
               let msg = "";
               if (props.min !== undefined && valor < props.min) {
                  msg = `O valor deve ser maior ou igual a ${formatarNumero(props.min, props.nCasas)}.`;
               } else if (props.max !== undefined && valor > props.max) {
                  msg = `O valor deve ser menor ou igual a ${formatarNumero(props.max, props.nCasas)}.`;
               }

               el.setCustomValidity(msg);
            }
         };

         watch(() => props.modelValue, (novoValor) => {
            if (!emFoco.value) {
                  textoFormatado.value = formatarNumero(novoValor, props.nCasas);
               }

               validarNativo(novoValor);
            }
         );

         const aoFocar = (): void => {
            emFoco.value = true;

            textoFormatado.value = props.modelValue === 0
               ? ""
               : String(props.modelValue).replace(".", ",");
         };

         const aoPressionarTecla = (event: KeyboardEvent): void => {
            const { key, ctrlKey, metaKey } = event;

            // Permite atalhos (Ctrl+C, Ctrl+V, Ctrl+A, Ctrl+Z, etc.)
            if (ctrlKey || metaKey) return;

            // Incremento e decremento pelas setas (comportamento nativo do type="number")
            if (key === "ArrowUp" || key === "ArrowDown") {
               event.preventDefault();
               const atual = parseNumeroPtBr(textoFormatado.value);
               const delta = key === "ArrowUp" ? props.step : -props.step;
               const novo = limitarAoIntervalo(atual + delta);

               textoFormatado.value = String(novo).replace(".", ",");
               validarNativo(novo);
               emit("update:modelValue", novo);
               return;
            }

            // Teclas de navegação e edição permitidas
            const teclasControle = [
               "Backspace", "Delete", "Tab", "Escape", "Enter",
               "ArrowLeft", "ArrowRight", "Home", "End"
            ];
            if (teclasControle.includes(key)) return;

            // Dígitos 0-9
            if (/^\d$/.test(key)) return;

            // Separador decimal (vírgula ou ponto, apenas um permitido)
            if (key === "," || key === ".") {
               const jaTemSeparador = textoFormatado.value.includes(",") || textoFormatado.value.includes(".");
               if (jaTemSeparador) {
                  event.preventDefault();
               }
               return;
            }

            // Sinal de negativo (apenas no início e se min permitir)
            if (key === "-" && permiteNegativo()) {
               const el = event.target as HTMLInputElement;
               const noInicio = el.selectionStart === 0;
               if (!noInicio || textoFormatado.value.includes("-")) {
                  event.preventDefault();
               }
               return;
            }

            // Bloqueia qualquer outra tecla (letras, símbolos, espaço)
            event.preventDefault();
         };
         
         const aoDigitar = (event: Event): void => {
            const el = event.target as HTMLInputElement;
            let raw = el.value;

            // Sanitiza mantendo dígitos, um sinal '-' no início e um separador decimal
            raw = raw.replace(/[^\d.,-]/g, "");
            if (!permiteNegativo()) {
               raw = raw.replace(/-/g, "");
            } else {
               raw = raw.replace(/(?!^)-/g, "");
            }

            // Troca ponto por vírgula se não houver vírgula ainda
            if (!raw.includes(",") && raw.includes(".")) {
               raw = raw.replace(".", ",");
            }

            // Mantém apenas a primeira vírgula e limita as casas decimais
            const partes = raw.split(",");
            if (partes.length > 1) {
               const parteInteira = partes[0];
               const parteDecimal = partes.slice(1).join("").slice(0, props.nCasas);
               raw = `${parteInteira},${parteDecimal}`;
            }

            textoFormatado.value = raw;
            if (el.value !== raw) {
               el.value = raw;
            }

            const numero = parseNumeroPtBr(raw);
            validarNativo(numero);
            emit("update:modelValue", numero);
         };

         const aoColar = (event: ClipboardEvent): void => {
            const textoColado = event.clipboardData?.getData("text") ?? "";
            if (!textoColado) return;

            event.preventDefault();
            const numero = parseNumeroPtBr(textoColado);
            const limitado = limitarAoIntervalo(numero);

            textoFormatado.value = String(limitado).replace(".", ",");
            validarNativo(limitado);
            emit("update:modelValue", limitado);
         };

         const aoRolarMouse = (event: WheelEvent): void => {
            if (emFoco.value && !props.disabled) {
               event.preventDefault();

               if(event.deltaY < 0) { 
                  ajustar(props.step);
               } else {
                  ajustar(-props.step);
               }
            }
         };

         const ajustar = (valor:number): void => {
            const atual = parseNumeroPtBr(textoFormatado.value);
            const novo = limitarAoIntervalo(atual + valor);
            const dom = event?.target as HTMLElement;
            if(dom.tagName === "I" && dom.parentNode) {
               const ancestral = dom.parentNode;
               (ancestral.childNodes[0] as HTMLElement).focus();
            }
            textoFormatado.value = String(novo).replace(".", ",");
            validarNativo(novo);
            emit("update:modelValue", novo);
         };
         
         const aoSair = () => {
            emFoco.value = false;
            const numero = limitarAoIntervalo(parseNumeroPtBr(textoFormatado.value));
            textoFormatado.value = formatarNumero(numero, props.nCasas);
            validarNativo(numero);
            emit("update:modelValue", numero);
         };

         return( 
            {
               inputRef,
               textoFormatado,
               aoFocar,
               aoPressionarTecla,
               aoDigitar,
               aoColar,
               aoRolarMouse,
               ajustar,
               aoSair
            }
         );
      }
   });
 </script>

 <style scoped>
   div {
      background-color: white;;
      border-radius: 10px;
      padding-right: 5px;
   }

   i {
      cursor: pointer;
      font-size: 10pt;
      margin-left: 3px;
   }

   i.bi-arrow-up {
      color: blue;
   }
   
   i.bi-arrow-down {
      color: darkred;
   }
 </style>