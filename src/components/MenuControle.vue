<template>
   <div class="controle me-4">
      <nav class="navbar">
         <div v-if="usuario">
            <a class="navbar-brand" href="#" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
               <i class="bi bi-person-fill"></i>
               <span class="usuario ms-2">{{ usuario?.nome }}</span>
            </a>
         </div>

         <div 
            v-if="usuario" 
            class="collapse navbar-collapse" 
            id="navbarSupportedContent"
            ref="menuCollapse"
         >
            <ul class="navbar-nav navbar-dark me-auto mb-1 flex-column ms-4 p-3 bg-dark">
               <li class="nav-item">
                  <a class="nav-link text-start w-100" href="#">Configurar</a>
               </li>
               <li class="nav-item">
                  <a class="nav-link text-start w-100" href="#" @click.prevent="abrirTrocarSenha">
                     Trocar Senha
                  </a>
               </li>
               <li class="nav-item dropdown">
                  <a class="nav-link d-flex justify-content-between align-items-end w-100" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                     <span>Banco</span>
                     <i class="bi bi-caret-right-fill"></i>
                  </a>
                  <ul class="dropdown-menu dropdown-menu-dark bg-dark ms-4">
                     <li>
                        <a class="dropdown-item w-100" href="#" @click.prevent="gerarBackup">Backup</a>
                     </li>
                     <li>
                        <a class="dropdown-item w-100" href="#" @click.prevent="abrirSeletorBackup">Restaurar</a>
                     </li>
                  </ul>
               </li>
               <hr />
               <li><hr class="dropdown-divider"></li>
               <li class="nav-item">
                  <a class="nav-link text-start w-100" href="#" @click.prevent="sair">Sair</a>
               </li>
            </ul>
         </div>
      </nav>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType, ref } from 'vue';
   import { IUsuario } from '../interfaces/IUsuario.ts';
   import { useStore } from '../store/index.ts';
   import { acaoUsuario, acaoBanco } from '../store/actions.ts';
   import { Collapse } from 'bootstrap';

   export default defineComponent({
      name: "MenuControle",
      props: {
         usuario: {} as PropType<IUsuario>
      },
      emits: ["abrirSeletorBackup", "abrirTrocarSenha"],
      setup(_, {emit}) {
         const store = useStore();
         const menuCollapse = ref<HTMLElement | null>(null);
        
         const fecharMenu = (): void => {
            if (menuCollapse.value) {
               Collapse.getOrCreateInstance(menuCollapse.value, { toggle: false }).hide();
            }
         };

         const gerarBackup = async (): Promise<void> => {
            fecharMenu();
            store.dispatch(acaoBanco.EXPORTAR_BANCO);
         };

         const abrirSeletorBackup = () => {
            fecharMenu();
            emit("abrirSeletorBackup");
         };

         const abrirTrocarSenha = (): void => {
            fecharMenu();
            emit("abrirTrocarSenha");
         };

         const sair = () => {
            fecharMenu();
            store.dispatch(acaoUsuario.DESCONECTA);
         };

         return({
            abrirSeletorBackup,
            abrirTrocarSenha,
            gerarBackup,
            menuCollapse,
            sair
         });
      }
   });
</script>

<style scoped>
   .controle ul {
      width: 150px;
   }

   .controle a {
      color: white;
      padding-top: 2px;
      padding-bottom: 2px;
   }

   .controle a:hover {
      color: yellow;
   }

   .controle hr {
      margin: 5px -12px 0 -12px;
      padding: 0;
   }
</style>