import { IGenerico } from "../interfaces/IGenerico.ts";
import { TipoNotificacao } from '../interfaces/INotificacao.ts';
import useNotificar from '../hooks/Notificador.ts';
import { banco } from './banco.ts';

export interface IVinculoExclusao {
   tabela: string;
   campo: string | string[];
   mensagem: string;
};

export interface IResultadoExclusao {
   sucesso: boolean;
   bloqueado?: boolean;
   mensagem?: string;
};

export const excluirRegistroComVinculos = async (
   tabela: string,
   id: number,
   vinculos: IVinculoExclusao[]
): Promise<IResultadoExclusao> => {
   try {
      for (const vinculo of vinculos) {
         const existe = await banco.findData(vinculo.tabela, vinculo.campo, id);
         if (existe) {
            console.error(`Erro ao excluir registro de ${tabela}: ${vinculo.mensagem}`);
            return {
               sucesso: false,
               bloqueado: true,
               mensagem: vinculo.mensagem
            };
         }
      }

      await banco.deleteData(tabela, id);
      return { sucesso: true };
   } catch (error) {
      console.error(`Erro ao excluir registro de ${tabela}:`, error);
      return {
         sucesso: false,
         bloqueado: false,
         mensagem: typeof error === 'string' ? error : undefined
      };
   }
};

export const ordenaLista = (lista: IGenerico[]) => {
   lista.sort((a, b) => a.nome.localeCompare(b.nome));
};

export const mensagem = (tipo : string, titulo : string, texto : string) : void => {
   const { notificar } = useNotificar();
   const erros : string[] = ["falha", "erro", "danger"];
   const tn = tipo.toLowerCase() == 'sucesso' 
                  ? 
                     TipoNotificacao.SUCESSO 
                  : 
                     (erros.find(err => err === tipo.toLowerCase()) != null 
                        ? 
                           TipoNotificacao.FALHA 
                        : 
                           TipoNotificacao.ATENCAO
                     );

   notificar(tn, titulo, texto);
};

export const notificarSalvamento = (
   sucesso: boolean,
   entidade: string,
   artigo: 'o' | 'a' = 'a'
): void => {
   const nomeEntidade = entidade.charAt(0).toUpperCase() + entidade.slice(1);
   const sufixo = artigo === 'a' ? 'a' : 'o';

   if (sucesso) {
      mensagem('Sucesso', `${nomeEntidade} salv${sufixo}`, `${artigo.toUpperCase()} ${entidade} foi salv${sufixo} com sucesso!`);
   } else {
      mensagem('Falha', `Erro ao salvar ${entidade}`, `Ocorreu um erro ao tentar salvar ${artigo} ${entidade}.`);
   }
};

export const notificarExclusao = (
   resultado: IResultadoExclusao,
   entidade: string,
   artigo: 'o' | 'a' = 'a'
): void => {
   const nomeEntidade = entidade.charAt(0).toUpperCase() + entidade.slice(1);
   const sufixo = artigo === 'a' ? 'a' : 'o';

   if (resultado.sucesso) {
      mensagem('Sucesso', `${nomeEntidade} excluíd${sufixo}`, `${artigo.toUpperCase()} ${entidade} foi excluíd${sufixo} com sucesso!`);
   } else if (resultado.bloqueado) {
      mensagem('Atenção', 'Exclusão não permitida', resultado.mensagem || `${nomeEntidade} possui vínculos.`);
   } else {
      mensagem('Falha', `Erro ao excluir ${entidade}`, `Ocorreu um erro ao tentar excluir ${artigo} ${entidade}.`);
   }
};