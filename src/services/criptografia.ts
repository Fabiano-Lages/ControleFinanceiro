const ITERACOES = 100_000;
const TAMANHO_CHAVE = 256;

function bufferParaHex(buffer: ArrayBuffer): string {
   return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
}

function hexParaBuffer(hex: string): Uint8Array {
   const bytes = new Uint8Array(hex.length / 2);
   for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
   }
   return bytes;
}

async function derivarChave(senha: string, salt: Uint8Array): Promise<string> {
   const encoder = new TextEncoder();
   const chaveBase = await crypto.subtle.importKey(
      "raw",
      encoder.encode(senha),
      "PBKDF2",
      false,
      ["deriveBits"]
   );

   const bitsDerivados = await crypto.subtle.deriveBits(
      {
         name: "PBKDF2",
         salt: salt as BufferSource,
         iterations: ITERACOES,
         hash: "SHA-256"
      },
      chaveBase,
      TAMANHO_CHAVE
   );

   return bufferParaHex(bitsDerivados);
}

/**
 * Gera um hash seguro no formato "saltHex:hashHex" para salvar no banco.
 */
export async function gerarHashSenha(senhaPlana: string): Promise<string> {
   const salt = crypto.getRandomValues(new Uint8Array(16));
   const hash = await derivarChave(senhaPlana, salt);
   return `${bufferParaHex(salt.buffer)}:${hash}`;
}

/**
 * Compara a senha digitada no login com o hash salvo no banco.
 */
export async function verificarSenha(senhaPlana: string, senhaArmazenada: string): Promise<boolean> {
   const partes = senhaArmazenada.split(":");
   if (partes.length !== 2) return false;

   const [saltHex, hashOriginal] = partes;
   const salt = hexParaBuffer(saltHex);
   const hashCalculado = await derivarChave(senhaPlana, salt);

   return hashCalculado === hashOriginal;
}