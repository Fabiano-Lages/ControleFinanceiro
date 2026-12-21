import { toRaw } from "vue";
import { IEstrutura } from "../interfaces/IEstrutura.ts";
import { IResultado } from "../interfaces/IResultado.ts";
import { estrutura } from "./estrutura.ts";

const serializarDado = <T>(valor: T): T => {
   const bruto = toRaw(valor);
   let retorno: T;

   if (bruto === null || bruto === undefined || typeof bruto !== 'object') {
      retorno = bruto;
   } else if (bruto instanceof Date) {
      retorno = new Date(bruto.getTime()) as unknown as T;
   } else if (Array.isArray(bruto)) {
      retorno = bruto.map((item) => serializarDado(item)) as unknown as T;
   } else {
      const resultado: Record<string, unknown> = {};
      for (const [chave, val] of Object.entries(bruto)) {
         resultado[chave] = serializarDado(val);
      }
      retorno = resultado as T;
   }

   return retorno;
};

const valorCorresponde = (atual: unknown, esperado: string | number): boolean => {
   let corresponde = false;

   if (atual !== null && atual !== undefined) {
      if (typeof atual === 'object') {
         const registro = atual as Record<string, unknown>;
         if ('id' in registro) {
            corresponde = valorCorresponde(registro.id, esperado);
         }
      } else {
         corresponde = String(atual) === String(esperado);
      }
   }

   return corresponde;
};

export const banco  = {
   db : null as null | IDBDatabase,
   nomeBanco: "FTL-Financeiro" as string,
   versaoBanco: 7,
   _inicializando: null as null | Promise<void>,
   iniciaBanco: function() : Promise<void> {
      if (this.db) {
         return Promise.resolve();
      }
      if (this._inicializando) {
         return this._inicializando;
      }

      const promessa = (async () => {
         if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
            try {
               const isPersisted = await navigator.storage.persist();
               if (isPersisted) {
                  console.log("Armazenamento persistente garantido.");
               } else {
                  console.warn("Armazenamento persistente não garantido.");
               }
            } catch (error) {
               console.warn("Não foi possível verificar o armazenamento persistente:", error);
            }
         }

         await this.abrirBanco(this.nomeBanco, this.versaoBanco);
      })().finally(() => {
         this._inicializando = null;
      });

      this._inicializando = promessa;
      return promessa;
   },
   estaVazio: async function() : Promise<boolean> {
      await this.asseguraBanco();
      return(
         new Promise((resolve, reject) => {
            let retorno : boolean = true;
            if (banco.db) {
               const tabelas = Array.from(banco.db.objectStoreNames);
               if (tabelas.length > 0) {
                  const transaction = banco.db.transaction(tabelas, "readonly");
                  let totalRegistros = 0;
                  let concluidas = 0;
      
                  tabelas.forEach((nomeTabela) => {
                     const req = transaction.objectStore(nomeTabela).count();
                     req.onsuccess = () => {
                        totalRegistros += req.result;
                        concluidas++;
                        if (concluidas === tabelas.length) {
                           retorno = totalRegistros === 0;
                           resolve(retorno);
                        }
                     };
                     
                     req.onerror = (event) => {
                        reject("Erro ao verificar registros: " + (event.target as IDBRequest).error?.name);
                     };
                  });
               } else {
                  resolve(retorno);
               }
            } else {
               resolve(retorno);
            } 
         })
      );
   },
   asseguraBanco: async function() : Promise<void> {
      if (!banco.db) {
         await banco.iniciaBanco();
      }
   },
   abrirBanco: function(nomeBanco: string, versao?: number) : Promise<void> {
      return(
         new Promise((resolve, reject) => {
            const request = versao === undefined
               ? indexedDB.open(nomeBanco)
               : indexedDB.open(nomeBanco, versao);

               request.onupgradeneeded = function(event) {
                  try {
                     banco.criaBanco(event.target as IDBOpenDBRequest);
                  } catch(error)  {
                     reject(error);
                  }
               };

            request.onsuccess = function() {
               banco.db = request.result;

               banco.db.onversionchange = () => {
                  banco.db?.close();
                  banco.db = null;
                  banco._inicializando = null;
               };

               resolve();
            };
   
            request.onerror = function() {
               reject('Erro de banco: ' + request.error?.name);
            };
            
            request.onblocked = () => {
               reject('A abertura do banco foi bloqueada.');
            };
         })
      );
   },
   addData: async function(tabela : string, data: object) : Promise<number> {
      await banco.garanteTabela(tabela);
      const dadosSerializados = serializarDado(data);

      return(
         new Promise((resolve, reject) => {
            if(banco.db) {
               const transaction = banco.db.transaction(tabela, 'readwrite');
               const objectStore = transaction.objectStore(tabela);
               const request = objectStore.add(dadosSerializados);

               request.onsuccess = function() {
                  resolve(Number(request.result));
               };
            
               request.onerror = function(event) {
                  reject('Erro adicionando registro: ' + (event.target as IDBRequest).error?.name);
               };
            } else {
               reject('Banco não inicializado');
            }
         })
      );
   },
   getData: async function(tabela : string, id : number) : Promise<IDBRequest> {
      await banco.garanteTabela(tabela);

      return(
         new Promise((resolve, reject) => {
            if(banco.db) {
               const transaction = banco.db.transaction(tabela, 'readonly');
               const objectStore = transaction.objectStore(tabela);
               const request = objectStore.get(id);
               
               request.onsuccess = function(event) {
                  resolve((event.target as IDBRequest).result);
               };
            
               request.onerror = function(event) {
                  reject('Erro recuperando registro: ' + (event.target as IDBRequest).error?.name);
               };
            } else {
               reject('Banco não inicializado');
            }
         })
      );
   },
   findData: async function(tabela: string, campo: string | string[], valor: string | number): Promise<boolean> {
      await banco.garanteTabela(tabela);
      const campos = Array.isArray(campo) ? campo : [campo];

      return (
         new Promise((resolve, reject) => {
            if (banco.db) {
               const transaction = banco.db.transaction(tabela, 'readonly');
               const objectStore = transaction.objectStore(tabela);
               const request = objectStore.openCursor();

               request.onsuccess = function(event) {
                  const cursor = (event.target as IDBRequest<IDBCursorWithValue | null>).result;
                  if (!cursor) {
                     resolve(false);
                     return;
                  }

                  const registro = cursor.value as Record<string, unknown> | undefined;
                  if (registro && campos.some((c) => valorCorresponde(registro[c], valor))) {
                     resolve(true);
                     return;
                  }

                  cursor.continue();
               };

               request.onerror = function(event) {
                  reject('Erro recuperando registro: ' + (event.target as IDBRequest).error?.name);
               };
            } else {
               reject('Banco não inicializado');
            }
         })
      );
   },
   updateData: async function(tabela: string, id: number, updatedData: object) : Promise<boolean> {
      await banco.garanteTabela(tabela);
      const dadosSerializados = serializarDado({ ...updatedData, id });

      return(
         new Promise((resolve, reject) => {
            if(banco.db) {
               const transaction = banco.db.transaction(tabela, 'readwrite');
               const objectStore = transaction.objectStore(tabela);
               const request = objectStore.put(dadosSerializados);
            
               request.onsuccess = function() {
                  resolve(true);
               };
            
               request.onerror = function(event: Event) {
                  reject('Erro atualizando registro: ' + (event.target as IDBRequest).error?.name);
               };
            } else {
               reject('Banco não inicializado');
            }
         })
      );
   },
   deleteData: async function(tabela: string, id : number) : Promise<boolean> {
      await banco.garanteTabela(tabela);

      return(
         new Promise((resolve, reject) => {
            if(banco.db) {
               const transaction = banco.db.transaction(tabela, 'readwrite');
               const objectStore = transaction.objectStore(tabela);
               const request = objectStore.delete(id);
      
               request.onsuccess = function() {
                  resolve(true);
               };
      
               request.onerror = function(event: Event) {
                  reject('Erro apagando registro: ' + (event.target as IDBRequest).error?.name);
               };
            } else {
               reject('Banco não inicializado');
            }
         })
      );
   },
   atualizaIndices: function(objectStore: IDBObjectStore, estr: IEstrutura) {
      estr.indices.forEach((indice: string, n: number) => {
         const nomeIndice = estr.tabela + "-" + n;
         const campo = indice.replace("*", "");

         if (!objectStore.indexNames.contains(nomeIndice)) {
            objectStore.createIndex(
               nomeIndice,
               campo.indexOf(",") > -1 ? campo.split(",") : campo,
               { unique: indice.startsWith("*") }
            );
         }
      });
   },
   criaTabela: function(db : IDBDatabase, estr : IEstrutura) {
      const objectStore : IDBObjectStore = db.createObjectStore(estr.tabela, { keyPath: 'id', autoIncrement: true });
      this.atualizaIndices(objectStore, estr);
   },
   criaBanco: function(target : IDBOpenDBRequest) : Promise<void> {
      return(
         new Promise((resolve, reject) => {
            if (target && target.result) {
               this.db = target.result;
               const meuBanco = this.db;
               const txUpgrade = target.transaction;
               
               estrutura.forEach((estr) => {
                  if (!meuBanco.objectStoreNames.contains(estr.tabela)) {
                     this.criaTabela(meuBanco, estr);
                  } else if (txUpgrade) {
                     const objectStore = txUpgrade.objectStore(estr.tabela);
                     this.atualizaIndices(objectStore, estr);
                  }
               });
   
               resolve();
            } else {
               reject('Banco não inicializado');
            }
         })
      );
   },
   garanteTabela: async function(tabela : string) : Promise<void> {
      await banco.asseguraBanco();

      return(
         new Promise((resolve, reject) => {
            const spec = estrutura.find((e) => e.tabela === tabela);

            if(!banco.db) {
               reject('Banco não inicializado');
            } else if(!spec) {
               reject('Tabela não encontrada na estrutura: ' + tabela);
            } else if(banco.db.objectStoreNames.contains(tabela)) {
               resolve();
            } else {
               const novaVersao = Math.max(banco.db.version + 1, banco.versaoBanco);
               banco.db.close();
               banco.db = null;

               this.abrirBanco(banco.nomeBanco, novaVersao)
                  .then(resolve)
                  .catch(reject);
            }
         })
      );
   },
   listaRegistros: async (tabela : string) : Promise<object[]> => {
      await banco.garanteTabela(tabela);
      if(banco.db) {
         return(
            new Promise((resolve, reject) => {
                  const transaction = banco.db!.transaction(tabela, 'readonly');
                  const objectStore = transaction.objectStore(tabela);
                  const request = objectStore.getAll();
                  request.onsuccess = function(event) {
                     resolve((event.target as IDBRequest).result);
                  };
               
                  request.onerror = function(event) {
                     reject((event.target as IDBRequest).error?.name);
                  };
               })
            );
      } else {
         throw new Error('Banco não inicializado');
      }
   },
   listaRegistrosPorUsuario: async <T>(tabela: string, idUsuario: number): Promise<T[]> => {
      await banco.garanteTabela(tabela);

      if (!banco.db) {
         throw new Error("Banco não inicializado");
      }

      return new Promise((resolve, reject) => {
         const transaction = banco.db!.transaction(tabela, "readonly");
         const objectStore = transaction.objectStore(tabela);

         // Procura se existe um índice simples criado especificamente para "idUsuario"
         const nomeIndiceUsuario = Array.from(objectStore.indexNames).find((nomeIndice) => {
            const idx = objectStore.index(nomeIndice);
            return idx.keyPath === "idUsuario";
         });

         // 1. Caminho rápido: busca direta pelo índice do IndexedDB
         if (nomeIndiceUsuario) {
            const index = objectStore.index(nomeIndiceUsuario);
            const request = index.getAll(idUsuario);

            request.onsuccess = (event) => {
               resolve(((event.target as IDBRequest).result || []) as T[]);
            };

            request.onerror = (event) => {
               reject((event.target as IDBRequest).error?.name);
            };
         } else {
            // 2. Fallback: se a tabela não tiver índice em "idUsuario", lê e filtra em memória
            const request = objectStore.getAll();
   
            request.onsuccess = (event) => {
               const todos = ((event.target as IDBRequest).result || []) as Record<string, unknown>[];
               const filtrados = todos.filter((item) => item.idUsuario === idUsuario);
               resolve(filtrados as T[]);
            };
   
            request.onerror = (event) => {
               reject((event.target as IDBRequest).error?.name);
            };
         }
      });
   },
   importDatabase: async (bancoJson: Record<string, object[]>) : Promise<IResultado> => {
      await banco.asseguraBanco();

      return(
         new Promise((resolve, reject) => {
            const db = banco.db;
            if(db) {
               const tabelasValidas = Object.keys(bancoJson).filter((storeName) =>
                  db.objectStoreNames.contains(storeName)
               );

               const transaction = db.transaction(Array.from(db.objectStoreNames), 'readwrite');
               let storesProcessed : number = 0;

               tabelasValidas.forEach(storeName  => {
                  const objectStore = transaction.objectStore(storeName);
                  const storeData = bancoJson[storeName];
                  
                  objectStore.clear();
                  
                  storeData.forEach(item => {
                     objectStore.put(serializarDado(item));
                  });

                  storesProcessed++;
               });

               transaction.oncomplete = function(event) {
                  if (storesProcessed === tabelasValidas.length) {
                     resolve({
                        sucesso: true,
                        mensagem: "Banco importado com sucesso!"
                     } as IResultado);
                  } else {
                     reject({
                        sucesso: false,
                        mensagem: "Erro ao importar dados: nem todas as tabelas foram processadas. " + (event.target as IDBRequest).error?.name
                     } as IResultado);
                  }
               };

               transaction.onerror = function(event) {
                  reject({
                     sucesso: false,
                     mensagem: "Erro ao importar dados: " + (event.target as IDBRequest).error?.name
                  } as IResultado);
               };
            } else {
               reject({
                  sucesso: false,
                  mensagem: "Banco não inicializado."
               } as IResultado);
            }
         })
      );
   },
   exportDatabase: async () : Promise<IResultado> => {
      await banco.asseguraBanco();

      return(
         new Promise((resolve, reject) => {
            const _db : IDBDatabase | null = banco.db;
            if(_db) {
               const transaction = _db.transaction(Array.from(_db.objectStoreNames), 'readonly');
               const exportData: Record<string, object[]> = {};
         
               let storesProcessed = 0;

               const tabelas = Array.from(_db.objectStoreNames);
         
               tabelas.forEach(storeName => {
                  const objectStore = transaction.objectStore(storeName);
                  const cursorRequest = objectStore.openCursor();
                  exportData[storeName] = [];
         
                  cursorRequest.onsuccess = function (event) {
                     if (event.target) {
                        const cursor = (event.target as IDBRequest).result;
                        if (cursor) {
                           exportData[storeName].push(cursor.value);
                           cursor.continue();
                        } else {
                           storesProcessed++;
                        }

                        if (storesProcessed === _db.objectStoreNames.length) {
                           const jsonData = JSON.stringify(exportData, null, 2);
                           const blob = new Blob([jsonData], { type: 'application/json' });
                           const url = URL.createObjectURL(blob);
            
                           const a = document.createElement('a');
                           a.href = url;
                           a.download = 'indexeddb_dump.json';
                           document.body.appendChild(a);
                           a.click();
                           document.body.removeChild(a);

                           resolve({
                              sucesso: true,
                              mensagem: "Banco exportado"
                           } as IResultado);
                        }
                     } else {
                        reject({
                           sucesso: false,
                           mensagem: 'Erro: event.target é null.'
                        } as IResultado);
                     }
                  };
                  
                  cursorRequest.onerror = function (event) {
                     reject('Erro ao exportar store: ' + storeName + " - " + (event.target as IDBRequest).error?.name);
                  };
               });
            } else {
               reject('Banco não inicializado');
            }
         })
      );
   }
};