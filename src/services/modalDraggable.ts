export function iniciarModaisArrastaveis(): void {
   let modalAtual: HTMLElement | null = null;
   let offsetX = 0;
   let offsetY = 0;

   document.addEventListener("mousedown", (e: MouseEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (!alvo) return;

      // Não inicia o arraste se clicar no botão de fechar ou em inputs dentro do cabeçalho
      if (alvo.closest("button, a, input, select, textarea")) return;

      const cabecalho = alvo.closest(".modal-cabecalho") as HTMLElement | null;
      if (!cabecalho) return;

      const caixa = cabecalho.closest(".modal-caixa") as HTMLElement | null;
      if (!caixa) return;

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
   });

   document.addEventListener("mousemove", (e: MouseEvent) => {
      if (!modalAtual) return;

      const larguraModal = modalAtual.offsetWidth;
      const alturaModal = modalAtual.offsetHeight;

      // Limita para o modal não sumir totalmente para fora da janela
      const maxLeft = Math.max(0, window.innerWidth - Math.min(larguraModal, window.innerWidth));
      const maxTop = Math.max(0, window.innerHeight - Math.min(alturaModal, 60));

      const novoLeft = Math.min(Math.max(0, e.clientX - offsetX), maxLeft);
      const novoTop = Math.min(Math.max(0, e.clientY - offsetY), maxTop);

      modalAtual.style.left = `${novoLeft}px`;
      modalAtual.style.top = `${novoTop}px`;
   });

   document.addEventListener("mouseup", () => {
      if (!modalAtual) return;
      modalAtual = null;
      document.body.style.userSelect = "";
   });
}