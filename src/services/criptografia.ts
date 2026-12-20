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

// --- Fallback SHA-256 / HMAC-SHA256 / PBKDF2 puro para contextos HTTP sem crypto.subtle ---
const K_SHA256 = new Uint32Array([
   0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
   0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
   0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
   0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
   0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
   0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
   0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
   0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

function sha256Bytes(mensagem: Uint8Array): Uint8Array {
   const bitLen = mensagem.length * 8;
   const padLen = (((mensagem.length + 8) >> 6) + 1) * 64;
   const buffer = new Uint8Array(padLen);
   buffer.set(mensagem);
   buffer[mensagem.length] = 0x80;

   const view = new DataView(buffer.buffer);
   view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
   view.setUint32(padLen - 4, bitLen >>> 0, false);

   let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
   let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
   const w = new Uint32Array(64);

   for (let offset = 0; offset < padLen; offset += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
      for (let i = 16; i < 64; i++) {
         const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
         const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
         w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
         const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
         const ch = (e & f) ^ (~e & g);
         const temp1 = (h + S1 + ch + K_SHA256[i] + w[i]) >>> 0;
         const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
         const maj = (a & b) ^ (a & c) ^ (b & c);
         const temp2 = (S0 + maj) >>> 0;

         h = g; g = f; f = e; e = (d + temp1) >>> 0;
         d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }

      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
   }

   const out = new Uint8Array(32);
   const outView = new DataView(out.buffer);
   [h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => outView.setUint32(idx * 4, val, false));
   return out;
}

function hmacSha256(chave: Uint8Array, dados: Uint8Array): Uint8Array {
   const bloco = 64;
   const k = chave.length > bloco ? sha256Bytes(chave) : chave;
   const ipad = new Uint8Array(bloco);
   const opad = new Uint8Array(bloco);

   for (let i = 0; i < bloco; i++) {
      const b = k[i] ?? 0;
      ipad[i] = b ^ 0x36;
      opad[i] = b ^ 0x5c;
   }

   const interno = new Uint8Array(bloco + dados.length);
   interno.set(ipad);
   interno.set(dados, bloco);
   const hashInterno = sha256Bytes(interno);

   const externo = new Uint8Array(bloco + 32);
   externo.set(opad);
   externo.set(hashInterno, bloco);
   return sha256Bytes(externo);
}

function pbkdf2Fallback(senha: string, salt: Uint8Array): string {
   const senhaBytes = new TextEncoder().encode(senha);
   const saltComBloco = new Uint8Array(salt.length + 4);
   saltComBloco.set(salt);
   new DataView(saltComBloco.buffer).setUint32(salt.length, 1, false);

   let u = hmacSha256(senhaBytes, saltComBloco);
   const resultado = new Uint8Array(u);

   for (let i = 1; i < ITERACOES; i++) {
      u = hmacSha256(senhaBytes, u);
      for (let j = 0; j < 32; j++) {
         resultado[j] ^= u[j];
      }
   }

   return bufferParaHex(resultado.buffer);
}
// -----------------------------------------------------------------------------------------

async function derivarChave(senha: string, salt: Uint8Array): Promise<string> {
   if (typeof window !== "undefined" && window.crypto?.subtle) {
      const encoder = new TextEncoder();
      const chaveBase = await window.crypto.subtle.importKey(
         "raw",
         encoder.encode(senha),
         "PBKDF2",
         false,
         ["deriveBits"]
      );

      const bitsDerivados = await window.crypto.subtle.deriveBits(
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

   return pbkdf2Fallback(senha, salt);
}

export async function gerarHashSenha(senhaPlana: string): Promise<string> {
   const salt = crypto.getRandomValues(new Uint8Array(16));
   const hash = await derivarChave(senhaPlana, salt);
   return `${bufferParaHex(salt.buffer)}:${hash}`;
}

export async function verificarSenha(senhaPlana: string, senhaArmazenada: string): Promise<boolean> {
   const partes = senhaArmazenada.split(":");
   if (partes.length !== 2) return false;

   const [saltHex, hashOriginal] = partes;
   const salt = hexParaBuffer(saltHex);
   const hashCalculado = await derivarChave(senhaPlana, salt);

   return hashCalculado === hashOriginal;
}