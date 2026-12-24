import { IEstadoCorretora } from '../store/modulos/corretora/index.ts';
import { IEstadoTipoInvestimento } from '../store/modulos/tipoinvestimento/index.ts';
import { IEstadoPapel } from '../store/modulos/papel/index.ts';
import { IEstadoMoeda } from '../store/modulos/moeda/index.ts';
import { IEstadoInvestimento } from '../store/modulos/investimento/index.ts';
import { IEstadoMovimento } from '../store/modulos/movimento/index.ts';
import { IEstadoHistoricoPreco } from '../store/modulos/historicoPreco/index.ts';
import { IEstadoSaldoCorretora } from '../store/modulos/saldoCorretora/index.ts';
import { INotificacao } from './INotificacao.ts';
import { IEstadoHistoricoDividendo } from '../store/modulos/historicoDividendo/index.ts';
import { IEstadoUsuario } from '../store/modulos/usuario/index.ts';
import { IEstadoChave } from '../store/modulos/chave/index.ts';
import { IEstadoConcessionaria } from '../store/modulos/concessionaria/index.ts';
import { IEstadoTipoConsumo } from '../store/modulos/tipoConsumo/index.ts';
import { IEstadoConsumo } from '../store/modulos/consumo/index.ts';

export interface IEstado {
   login: IEstadoUsuario;
   corretora: IEstadoCorretora;
   tipoInvestimento: IEstadoTipoInvestimento;
   papel: IEstadoPapel;
   moeda: IEstadoMoeda;
   investimento: IEstadoInvestimento;
   movimento: IEstadoMovimento;
   historicoPreco: IEstadoHistoricoPreco;
   historicoDividendo: IEstadoHistoricoDividendo;
   saldoCorretora: IEstadoSaldoCorretora;
   chave: IEstadoChave;
   notificacoes: INotificacao[];
   concessionaria: IEstadoConcessionaria;
   tipoConsumo: IEstadoTipoConsumo;
   consumo: IEstadoConsumo
}
