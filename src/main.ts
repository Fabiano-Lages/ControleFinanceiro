import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { createApp } from 'vue';
import { store, key } from './store/index.ts';
import App from './App.vue';
import roteador from './router/index.ts';
import { banco } from './services/banco.ts';
import { iniciarModaisArrastaveis } from "./services/modalDraggable.ts";

const iniciarAplicacao = async (): Promise<void> => {
   try {
      await banco.iniciaBanco();
   } catch (error) {
      console.error('Erro ao inicializar o banco de dados:', error);
   }

   createApp(App)
      .use(roteador)
      .use(store, key)
      .mount('#app');

   iniciarModaisArrastaveis();
};

void iniciarAplicacao();