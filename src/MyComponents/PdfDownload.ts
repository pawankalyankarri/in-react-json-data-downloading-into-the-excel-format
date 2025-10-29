import jsPDF from "jspdf";
import html2canvas from "html2canvas-oklch";

export const PdfDownload = async (reportRef: React.RefObject<HTMLDivElement>) => {
  const element = reportRef.current;
  if (!element) return;

  // Wait for the DOM and styles to fully render
  await new Promise((resolve) => setTimeout(resolve, 500));

  const canvas = await html2canvas(element, {
    backgroundColor: getComputedStyle(element).backgroundColor || "#ffffff", // use current UI color
    scale: 2, // better clarity
    useCORS: true,
    logging: false,
    // preferCSSPageSize: true,
    windowWidth: element.scrollWidth,
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4",true);
  const pageWidth = pdf.internal.pageSize.getWidth();
  const imgHeight = (canvas.height * pageWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", 0, 0, pageWidth, imgHeight);
  pdf.save("ValidationReport.pdf");
};
