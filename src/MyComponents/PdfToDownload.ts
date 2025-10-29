import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const PdfToDownload = (data: any[], fileName: string) => {
  const doc = new jsPDF();
  console.log("data", data);
  data.forEach((item: any) => {
    // console.log('item',Object.keys(item.fields[0]))  // here converting [field_name => FieldName]
    const formatedHeader = Object.keys(item.fields[0]).map((Word:string)=>Word.split("_").filter(Boolean).map((word:string)=>word.charAt(0).toUpperCase()+word.slice(1).toLowerCase()).join(""))
    const headers = [formatedHeader];
    // console.log('header',formatedHeader)

    const rows = item.fields.map((obj: any) =>Object.values(obj).filter((val:any)=>typeof val !== 'object'));
    console.log('rows',rows)
    // console.log('objvalues',Object.values(item.fields[0]))
    autoTable(doc, {
      head: headers,
      body: rows,
      styles : {fontSize: 8}
    });
  });

  doc.save(`${fileName}.pdf`);
};
