import { IUsuario } from './IUsuario.ts';
import { IEstadoCorretora } from '../store/modulos/corretora/index.ts';
import { IEstadoTipoInvestimento } from '../store/modulos/tipoinvestimento/index.ts';
import { IEstadoPapel } from '../store/modulos/papel/index.ts';
import { IEstadoMoeda } from '../store/modulos/moeda/index.ts';
import { IEstadoInvestimento } from '../store/modulos/investimento/index.ts';
import { IEstadoMovimento } from '../store/modulos/movimento/index.ts';
import { IEstadoHistoricoPreco } from '../store/modulos/historicoPreco/index.ts';
import { IEstadoSaldoCorretora } from '../store/modulos/saldoCorretora/index.ts';
import { INotificacao } from './INotificacao.ts';

export interface IEstado {
   usuario: IUsuario;
   corretora: IEstadoCorretora;
   tipoInvestimento: IEstadoTipoInvestimento;
   papel: IEstadoPapel;
   moeda: IEstadoMoeda;
   investimento: IEstadoInvestimento;
   movimento: IEstadoMovimento;
   historicoPreco: IEstadoHistoricoPreco;
   saldoCorretora: IEstadoSaldoCorretora;
   notificacoes: INotificacao[];
}
