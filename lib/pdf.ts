// Extracts selectable text from a PDF in the browser, so the parsed resume/JD
// can flow into the form and be sent to n8n as plain text (no backend change).
export async function extractPdfText(file: File): Promise<string> {
  // Loaded lazily so pdfjs never runs on the server and isn't in the initial bundle.
  const pdfjs: any = await import("pdfjs-dist");

  // Match the worker to the installed version, served from unpkg (needs internet).
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data }).promise;

  let text = "";
  for (let page = 1; page <= doc.numPages; page++) {
    const content = await (await doc.getPage(page)).getTextContent();
    text += content.items.map((it: any) => ("str" in it ? it.str : "")).join(" ") + "\n";
  }
  return text.trim();
}
