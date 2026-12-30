export interface IGooglePayload {
   sub: string;       // ID único e fixo da conta Google
   email: string;
   name: string;
   picture?: string;
}

export function decodificarJwtGoogle(token: string): IGooglePayload {
   const base64Url = token.split('.')[1];
   const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
   const jsonPayload = decodeURIComponent(
      atob(base64)
         .split('')
         .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
         .join('')
   );

   return JSON.parse(jsonPayload) as IGooglePayload;
}