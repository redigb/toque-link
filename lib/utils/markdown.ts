// Helper simple y seguro de renderizado de Markdown para Servidor y Cliente

export function renderMarkdown(text: string): string {
  if (!text) return "";
  let clean = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  
  // Negrita (**texto**)
  clean = clean.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  
  // Cursiva (*texto*)
  clean = clean.replace(/\*(.*?)\*/g, "<em>$1</em>");
  
  // Listas simples (- elemento)
  clean = clean.replace(/^(?:-|\*)\s+(.+)$/gm, "<li>$1</li>");
  
  // Envolver listas consecutivas en <ul>
  clean = clean.replace(/(<li>[\s\S]*?<\/li>)+/g, "<ul>$&</ul>");

  
  // Saltos de línea (\n)
  clean = clean.replace(/\n/g, "<br />");
  
  return clean;
}
