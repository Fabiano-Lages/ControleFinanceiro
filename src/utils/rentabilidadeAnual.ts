import { IGenerico } from "../interfaces/IGenerico.ts";
import { IHistoricoCotacao } from "../interfaces/IHistoricoCotacao.ts";
import { IHistoricoPreco } from "../interfaces/IHistoricoPreco.ts";
import { IInvestimento } from "../interfaces/IInvestimento.ts";
import { IMovimento } from "../interfaces/IMovimento.ts";
import { ISaldoCorretora } from "../interfaces/ISaldoCorretora.ts";
import { arredondar, obterTaxaMoedaAtual } from "../services/calculos.ts";

export interface ICelulaMensal {
   mes: number;
   valor: number;
   possuiDados: boolean;
}

export interface ILinhaInstituicao {
   idCorretora: number;
   nome: string;
   meses: ICelulaMensal[];
   total: number;
   mediaMensal: number;
   projetado: number;
}

export interface ILinhaConsolidada {
   meses: ICelulaMensal[];
   total: number;
   mediaMensal: number;
   projetado: number;
}

export interface IDadosRentabilidadeAnual {
   ano: number;
   instituicoes: ILinhaInstituicao[];
   carteira: ILinhaConsolidada;
   rendimento: ILinhaConsolidada;
   patrimonio: ILinhaConsolidada;
   maxAbsolutoTotalInstituicoes: number;
}

export interface IParametrosRentabilidadeAnual {
   ano: number;
   idUsuario: number;
   corretoras: IGenerico[];
   investimentos: IInvestimento[];
   movimentos: IMovimento[];
   historicoPrecos: IHistoricoPreco[];
   historicoCotacoes: IHistoricoCotacao[];
   moedas: IGenerico[];
   lancamentosSaldo: ISaldoCorretora[];
}

export const NOMES_MESES = [
   "Janeiro",
   "Fevereiro",
   "Março",
   "Abril",
   "Maio",
   "Junho",
   "Julho",
   "Agosto",
   "Setembro",
   "Outubro",
   "Novembro",
   "Dezembro"
];

export const obterAnosDisponiveis = (
   idUsuario: number,
   investimentos: IInvestimento[],
   movimentos: IMovimento[],
   historicoPrecos: IHistoricoPreco[],
   lancamentosSaldo: ISaldoCorretora[]
): number[] => {
   const anos = new Set<number>();
   anos.add(new Date().getFullYear());

   const idsInvUsuario = new Set(
      investimentos.filter((i) => i.idUsuario === idUsuario).map((i) => i.id)
   );

   for (const mov of movimentos) {
      if (mov.idUsuario === idUsuario && mov.data && mov.data.length >= 4) {
         const ano = Number(mov.data.slice(0, 4));
         if (Number.isFinite(ano) && ano > 1900) {
            anos.add(ano);
         }
      }
   }

   for (const h of historicoPrecos) {
      if (idsInvUsuario.has(h.idInvestimento) && h.data && h.data.length >= 4) {
         const ano = Number(h.data.slice(0, 4));
         if (Number.isFinite(ano) && ano > 1900) {
            anos.add(ano);
         }
      }
   }

   for (const l of lancamentosSaldo) {
      if (l.idUsuario === idUsuario && l.data && l.data.length >= 4) {
         const ano = Number(l.data.slice(0, 4));
         if (Number.isFinite(ano) && ano > 1900) {
            anos.add(ano);
         }
      }
   }

   const resultado = Array.from(anos).sort((a, b) => b - a);
   return resultado;
};

const calcularRentabilidadeAcumulada = (meses: ICelulaMensal[]): number => {
   let fator = 1;
   let possuiAlgum = false;

   for (const m of meses) {
      if (m.possuiDados) {
         fator *= 1 + m.valor / 100;
         possuiAlgum = true;
      }
   }

   const resultado = possuiAlgum ? arredondar((fator - 1) * 100, 2) : 0;
   return resultado;
};

const calcularSaldoCaixaAteData = (
   idCorretora: number,
   dataLimite: string,
   lancamentos: ISaldoCorretora[],
   moedas: IGenerico[],
   historicoCotacoes: IHistoricoCotacao[],
   investimentos: IInvestimento[]
): number => {
   const porMoeda = new Map<number, number>();

   for (const l of lancamentos) {
      if (l.idCorretora === idCorretora && l.data <= dataLimite) {
         porMoeda.set(l.idMoeda, arredondar((porMoeda.get(l.idMoeda) || 0) + l.valor, 2));
      }
   }

   let totalReal = 0;
   for (const [idMoeda, saldo] of porMoeda.entries()) {
      const taxa = obterTaxaMoedaAtual(idMoeda, moedas, historicoCotacoes, investimentos);
      totalReal = arredondar(totalReal + saldo * taxa, 2);
   }

   return totalReal;
};

export const calcularRentabilidadeAnual = (
   params: IParametrosRentabilidadeAnual
): IDadosRentabilidadeAnual => {
   const investimentosUsuario = params.investimentos.filter((i) => i.idUsuario === params.idUsuario);
   const lancamentosUsuario = params.lancamentosSaldo.filter((l) => l.idUsuario === params.idUsuario);
   const idsInvUsuario = new Set(investimentosUsuario.map((i) => i.id));
   const historicosUsuario = params.historicoPrecos.filter((h) => idsInvUsuario.has(h.idInvestimento));

   const idsCorretorasAtivas = new Set<number>();
   for (const inv of investimentosUsuario) {
      idsCorretorasAtivas.add(inv.idCorretora);
   }
   for (const l of lancamentosUsuario) {
      idsCorretorasAtivas.add(l.idCorretora);
   }

   const corretorasAtivas = params.corretoras
      .filter((c) => idsCorretorasAtivas.has(c.id))
      .sort((a, b) => a.nome.localeCompare(b.nome));

   const instituicoes: ILinhaInstituicao[] = [];
   const rendimentoMensalCarteira: number[] = Array(12).fill(0);
   const patrimonioMensalCarteira: number[] = Array(12).fill(0);
   const possuiDadosCarteira: boolean[] = Array(12).fill(false);

   for (const corr of corretorasAtivas) {
      const invsCorr = investimentosUsuario.filter((i) => i.idCorretora === corr.id);
      const idsInvsCorr = new Set(invsCorr.map((i) => i.id));
      const meses: ICelulaMensal[] = [];

      for (let m = 1; m <= 12; m++) {
         const mesStr = String(m).padStart(2, '0');
         const prefixoMes = `${params.ano}-${mesStr}`;
         const fimMes = `${prefixoMes}-31`;

         let rendimentoMes = 0;
         let possuiSnapshotNoMes = false;

         for (const h of historicosUsuario) {
            if (idsInvsCorr.has(h.idInvestimento) && h.data.startsWith(prefixoMes)) {
               rendimentoMes = arredondar(rendimentoMes + h.diferenca, 2);
               possuiSnapshotNoMes = true;
            }
         }

         let ativosFimMes = 0;
         for (const inv of invsCorr) {
            const histsAteMes = historicosUsuario
               .filter((h) => h.idInvestimento === inv.id && h.data <= fimMes)
               .sort((a, b) => a.data.localeCompare(b.data));

            if (histsAteMes.length > 0) {
               ativosFimMes = arredondar(ativosFimMes + histsAteMes[histsAteMes.length - 1].valorAtual, 2);
            }
         }

         const caixaFimMes = calcularSaldoCaixaAteData(
            corr.id,
            fimMes,
            lancamentosUsuario,
            params.moedas,
            params.historicoCotacoes,
            investimentosUsuario
         );

         const patrimonioFimMes = arredondar(ativosFimMes + caixaFimMes, 2);
         const baseMes = arredondar(patrimonioFimMes - rendimentoMes, 2);
         const percentualMes = possuiSnapshotNoMes && baseMes > 0
            ? arredondar((rendimentoMes / baseMes) * 100, 2)
            : 0;

         meses.push({
            mes: m,
            valor: percentualMes,
            possuiDados: possuiSnapshotNoMes
         });

         if (possuiSnapshotNoMes) {
            rendimentoMensalCarteira[m - 1] = arredondar(rendimentoMensalCarteira[m - 1] + rendimentoMes, 2);
            possuiDadosCarteira[m - 1] = true;
         }
         patrimonioMensalCarteira[m - 1] = arredondar(patrimonioMensalCarteira[m - 1] + patrimonioFimMes, 2);
      }

      const mesesComDados = meses.filter((item) => item.possuiDados);
      const total = calcularRentabilidadeAcumulada(meses);
      const mediaMensal = mesesComDados.length > 0
         ? arredondar(total / mesesComDados.length, 2)
         : 0;
      const projetado = arredondar(mediaMensal * 12, 2);

      instituicoes.push({
         idCorretora: corr.id,
         nome: corr.nome,
         meses,
         total,
         mediaMensal,
         projetado
      });
   }

   const carteiraMeses: ICelulaMensal[] = [];
   const rendimentoMeses: ICelulaMensal[] = [];
   const patrimonioMeses: ICelulaMensal[] = [];

   for (let m = 1; m <= 12; m++) {
      const idx = m - 1;
      const temDados = possuiDadosCarteira[idx];
      const rend = rendimentoMensalCarteira[idx];
      const pat = patrimonioMensalCarteira[idx];
      const base = arredondar(pat - rend, 2);
      const pct = temDados && base > 0 ? arredondar((rend / base) * 100, 2) : 0;

      carteiraMeses.push({ mes: m, valor: pct, possuiDados: temDados });
      rendimentoMeses.push({ mes: m, valor: rend, possuiDados: temDados });
      patrimonioMeses.push({ mes: m, valor: pat, possuiDados: temDados || pat > 0 });
   }

   const carteiraComDados = carteiraMeses.filter((item) => item.possuiDados);
   const totalCarteira = calcularRentabilidadeAcumulada(carteiraMeses);
   const mediaCarteira = carteiraComDados.length > 0
      ? arredondar(totalCarteira / carteiraComDados.length, 2)
      : 0;

   let totalRendimento = 0;
   for (const r of rendimentoMeses) {
      if (r.possuiDados) {
         totalRendimento = arredondar(totalRendimento + r.valor, 2);
      }
   }
   const rendComDados = rendimentoMeses.filter((item) => item.possuiDados);
   const mediaRendimento = rendComDados.length > 0
      ? arredondar(totalRendimento / rendComDados.length, 2)
      : 0;

   const patComDados = patrimonioMeses.filter((item) => item.possuiDados);
   const totalPatrimonio = patComDados.length > 0 ? patComDados[patComDados.length - 1].valor : 0;
   let somaPatrimonio = 0;
   for (const p of patComDados) {
      somaPatrimonio = arredondar(somaPatrimonio + p.valor, 2);
   }
   const mediaPatrimonio = patComDados.length > 0
      ? arredondar(somaPatrimonio / patComDados.length, 2)
      : 0;

   let maxAbs = 0;
   for (const inst of instituicoes) {
      const absVal = Math.abs(inst.total);
      if (absVal > maxAbs) {
         maxAbs = absVal;
      }
   }

   const resultado: IDadosRentabilidadeAnual = {
      ano: params.ano,
      instituicoes,
      carteira: {
         meses: carteiraMeses,
         total: totalCarteira,
         mediaMensal: mediaCarteira,
         projetado: arredondar(mediaCarteira * 12, 2)
      },
      rendimento: {
         meses: rendimentoMeses,
         total: totalRendimento,
         mediaMensal: mediaRendimento,
         projetado: arredondar(mediaRendimento * 12, 2)
      },
      patrimonio: {
         meses: patrimonioMeses,
         total: totalPatrimonio,
         mediaMensal: mediaPatrimonio,
         projetado: 0
      },
      maxAbsolutoTotalInstituicoes: maxAbs
   };

   return resultado;
};
