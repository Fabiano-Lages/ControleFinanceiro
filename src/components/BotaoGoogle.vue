<template>
   <div class="d-flex justify-content-center w-100">
      <div class="google-btn-wrapper" ref="googleBtn"></div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, onMounted, ref } from 'vue';
   import { decodificarJwtGoogle } from '../utils/googleAuth.ts';
   import { useStore } from '../store/index.ts';
   import { acaoUsuario } from '../store/actions.ts';

   export default defineComponent({
      name:"BotaoGoogle",
      setup() {
         const googleBtn = ref<HTMLElement | null>(null);
         const store = useStore();

         const aoLogarComGoogle = async (response: { credential: string }) => {
            const dadosGoogle = decodificarJwtGoogle(response.credential);
            if (dadosGoogle.email) {
                await store.dispatch(acaoUsuario.LOGIN_GOOGLE, dadosGoogle);
            }
         };

         onMounted(() => {
            const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
            if (window.google && googleBtn.value && clientId) {
               window.google.accounts.id.initialize({
                  client_id: clientId,
                  callback: aoLogarComGoogle
               });

               window.google.accounts.id.renderButton(googleBtn.value, {
                  theme: 'outline',
                  size: 'large',
                  text: 'continue_with',
                  shape: 'rectangular'
               });
            }
         });
         return({
            googleBtn
         });
      }
   });
</script>

<style scoped>
   .google-btn-wrapper {
      border-radius: 7px;
      overflow: hidden;
      display: inline-flex;
      line-height: 0;
   }
</style>