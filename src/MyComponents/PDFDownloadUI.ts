import { toPng } from "html-to-image";
import jsPDF from "jspdf";

export const PDFDownload = async (componentRef:React.RefObject<HTMLDivElement>) => {
    if(!componentRef?.current)return;
    // console.log('working ')
    
    const printArea = document.createElement("div");
    printArea.innerHTML = componentRef.current?.innerHTML || "";
    printArea.style.position = "absolute";
    printArea.style.left = "-9999px";
    printArea.style.width = "794px"; // A4 width
    printArea.style.boxSizing = "border-box";
    printArea.style.backgroundColor = "#ffffff";
    printArea.style.color = "#000000";
    printArea.style.lineHeight = "1.4";
    printArea.style.margin = "0";
    printArea.style.boxShadow = "none";
    printArea.style.fontSize = "12";
    printArea.style.top = "0";
    printArea.style.left = "0";
    
    printArea.style.height = `${componentRef.current?.scrollHeight}px`;
    //  removing scrollbars
    printArea.querySelectorAll("*").forEach((e) => {
      const el = e as HTMLElement;
      el.style.overflow = "visible";
      el.style.maxHeight = "none";
    });
    // for removing emoj and img
    printArea.querySelectorAll("*").forEach((el: Element) => {
      el.childNodes.forEach((node: ChildNode) => {
        if (
          node.nodeType === Node.TEXT_NODE &&
          node.textContent &&
          node.textContent.includes("🖨️")
        ) {
          node.textContent = node.textContent.replace("🖨️", "").trim();
        }
      });
    });
    // removing img with excel_logo alt
    printArea.querySelectorAll("img").forEach((el) => {
      if (el.alt === "excel_logo") {
        el.remove();
      }
    });


    document.body.appendChild(printArea);

    await new Promise((r) => setTimeout(r, 300)); // Wait for styles to apply

    try {
      //  Convert DOM to image 
      const dataUrl = await toPng(printArea, {
        quality: 1,
        pixelRatio: 3,
        cacheBust: true,
        height: printArea.scrollHeight,


        style: {
          padding: "0",
          margin: "0",
          boxShadow: "none",
          background: "#ffffff",
          transform: "scale(1)",
          transformOrigin: "top left",
          position : "absolute",
          left : "29px"
        },
      });
      
      //  Generate PDF
      const pdf = new jsPDF("p", "mm", "a4");  // (orientation , unit, pageformat) 
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const img = new Image();
      img.src = dataUrl;

      await new Promise((resolve) => {
        img.onload = () => {
          const imgWidth = pageWidth - 10; // margins
          const imgHeight = (img.height * imgWidth) / img.width;
          let heightLeft = imgHeight;
          let position = 0;

          pdf.addImage(img, "PNG", 5, position + 5, imgWidth, imgHeight);
          heightLeft -= pageHeight;

          while (heightLeft > 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(img, "PNG", 5, position + 5, imgWidth, imgHeight);
            heightLeft -= pageHeight;
          }

          pdf.save("ValidationReport.pdf");
          resolve(true);
        };
      });
    } catch (error) {
      console.error("PDF download failed:", error);
    } finally {
      document.body.removeChild(printArea);
    }
  };