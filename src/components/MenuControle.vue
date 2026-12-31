<template>
   <div class="controle me-4">
      <nav class="navbar">
         <div v-if="usuario">
            <a class="navbar-brand" href="#" @click.prevent="mostraMenu">
               <img v-if="usuario.foto" class='fotoUsuario' :src="usuario?.foto" />
               <i v-else class="bi bi-person-fill"></i>
               <span class="usuario ms-2">{{ usuario?.nome }}</span>
            </a>
         </div>

         <div 
            v-if="usuario" 
            class="navbar-collapse" 
            :class="exibeMenu ? '' : 'collapse'"
            id="navbarSupportedContent"
         >
            <ul 
               class="navbar-nav navbar-dark me-auto mb-1 flex-column ms-4 p-3 bg-dark" 
               :class="exibeMenu ? 'show' : ''"
               v-on:mouseover="paraFechamento" 
               v-on:mouseout="reiniciaFechamento"
            >
               <li class="nav-item">
                  <a class="nav-link text-start w-100" href="#" @click.prevent="abrirConfigurar">
                     Configurar
                  </a>
               </li>
               <li class="nav-item">
                  <a class="nav-link text-start w-100" href="#" @click.prevent="abrirTrocarSenha">
                     Trocar Senha
                  </a>
               </li>
               <li class="nav-item dropdown">
                  <a class="nav-link w-100 text-start" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false" @click.prevent="exibeBanco = !exibeBanco">
                     <span>Banco</span>
                     <i class="ms-2 bi" :class="exibeBanco ? 'bi-caret-down-fill' : 'bi-caret-right-fill'"></i>
                  </a>
                  <ul class="dropdown-menu dropdown-menu-dark bg-dark ms-4" :class="exibeBanco ? 'show' : ''">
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

   export default defineComponent({
      name: "MenuControle",
      props: {
         usuario: {} as PropType<IUsuario>
      },
      emits: ["abrirSeletorBackup", "abrirTrocarSenha", "abrirConfigurar"],
      setup(_, {emit}) {
         const store = useStore();
         const exibeBanco = ref(false);
         const exibeMenu = ref(false);
         const tempo = 7 * 1000;
         let intervaloMenu : number = 0;
        
         const fecharMenu = (): void => {
            exibeBanco.value = false;
            exibeMenu.value = false;
            if(intervaloMenu > 0) {
               clearTimeout(intervaloMenu);
               intervaloMenu = 0;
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

         const abrirConfigurar = () => {
            fecharMenu();
            emit("abrirConfigurar");
         };

         const mostraMenu = () => {
            exibeMenu.value = !exibeMenu.value;
            if(exibeMenu.value) {
               intervaloMenu = setTimeout(fecharMenu, tempo);
            }
         };

         const paraFechamento = () => {
            if(intervaloMenu > 0) {
               clearTimeout(intervaloMenu);
               intervaloMenu = 0;
            }
         };

         const reiniciaFechamento = () => {
            intervaloMenu = setTimeout(fecharMenu, tempo);
         };

         const sair = () => {
            fecharMenu();
            store.dispatch(acaoUsuario.DESCONECTA);
         };

         return({
            exibeBanco,
            exibeMenu,
            mostraMenu,
            paraFechamento,
            reiniciaFechamento,
            abrirSeletorBackup,
            abrirTrocarSenha,
            abrirConfigurar,
            gerarBackup,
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

   #navbarSupportedContent {
      z-index: 500;
   }

   #navbarSupportedContent ul {
      box-shadow: 5px 5px 5px black;
   }

   img.fotoUsuario {
      height: 35px;
      border-radius: 25px;
      border: solid white 1px;
   }
</style>