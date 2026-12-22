export function iniciarModaisArrastaveis(): void {
   let modalAtual: HTMLElement | null = null;
   let offsetX = 0;
   let offsetY = 0;

   document.addEventListener("mousedown", (e: MouseEvent) => {
      let alvo = e.target as HTMLElement | null;
      let cabecalho = null;
      if (alvo) {
         if(alvo.closest("button, a, input, select, textarea")) {
            alvo = null;
         } else {
            cabecalho = alvo.closest(".modal-cabecalho") as HTMLElement | null;
         }
      }

      if (cabecalho) {
         const caixa = cabecalho.closest(".modal-caixa") as HTMLElement | null;
         if(caixa) {
            modalAtual = caixa;

            const rect = caixa.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;

            // Garante posicionamento fixo para mover livremente pela tela
            caixa.style.position = "fixed";
            caixa.style.margin = "0";
            caixa.style.left = `${rect.left}px`;
            caixa.style.top = `${rect.top}px`;
            caixa.style.zIndex = "1051";

            document.body.style.userSelect = "none";
         }
      }
   });

   document.addEventListener("mousemove", (e: MouseEvent) => {
      if (modalAtual) {
         const larguraModal = modalAtual.offsetWidth;
         const alturaModal = modalAtual.offsetHeight;

         // Limita para o modal não sumir totalmente para fora da janela
         const maxLeft = Math.max(0, window.innerWidth - Math.min(larguraModal, window.innerWidth));
         const maxTop = Math.max(0, window.innerHeight - Math.min(alturaModal, 60));

         const novoLeft = Math.min(Math.max(0, e.clientX - offsetX), maxLeft);
         const novoTop = Math.min(Math.max(0, e.clientY - offsetY), maxTop);

         modalAtual.style.left = `${novoLeft}px`;
         modalAtual.style.top = `${novoTop}px`;
      }
   });

   document.addEventListener("mouseup", () => {
      if (modalAtual) {
         modalAtual = null;
         document.body.style.userSelect = "";
      }
   });
}