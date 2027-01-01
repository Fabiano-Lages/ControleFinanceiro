import { createRouter, createWebHistory } from 'vue-router';
import DashBoard from '../views/DashBoard.vue';

const roteador = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: "/",
            name: "DashBoard",
            component: DashBoard
        },
        {
            path: "/corretora",
            name: "Corretora",
            component: () => import("../views/ListaCorretoras.vue")
        },
        {
            path: "/moeda",
            name: "Moeda",
            component: () => import("../views/ListaMoedas.vue")
        },
        {
            path: "/papel",
            name: "Papel",
            component: () => import("../views/ListaPapel.vue")
        },
        {
            path: "/tipoinvestimento",
            name: "TipoInvestimento",
            component: () => import("../views/ListaTipoInvestimento.vue")
        },
        {
            path: "/concessionaria",
            name: "Concessionaria",
            component: () => import("../views/ListaConcessionarias.vue")
        },
        {
            path: "/tipoconsumo",
            name: "TipoConsumo",
            component: () => import("../views/ListaTipoConsumo.vue")
        },
        {
            path: "/bandeira",
            name: "Bandeira",
            component: () => import("../views/ListaBandeira.vue")
        },
        {
            path: "/cartao",
            name: "Cartao",
            component: () => import("../views/ListaCartao.vue")
        },
        {
            path: "/fornecedor",
            name: "Fornecedor",
            component: () => import("../views/ListaFornecedor.vue")
        },
        {
            path: "/investimentos",
            name: "Investimentos",
            component: () => import("../views/Investimentos.vue")
        },
        {
            path: "/consumo",
            name: "Consumo",
            component: () => import("../views/Consumo.vue")
        },
        {
            path: "/fatura",
            name: "Fatura",
            component: () => import("../views/Fatura.vue")
        },
        {
            path: "/orcamento",
            name: "Orcamento",
            component: () => import("../views/Orcamento.vue")
        }
    ]
});

roteador.afterEach(() => {
    const dropdownElement = document.querySelector('.dropdown-menu');
    if (dropdownElement && dropdownElement.classList.contains("show")) {
        dropdownElement.classList.remove("show");
    }
});

export default roteador;