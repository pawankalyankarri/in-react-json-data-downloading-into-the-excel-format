import * as XLSX from "xlsx-js-style";
import { saveAs } from "file-saver";

export const ExcelToDownload = (data: any[], header: any, filename: string) => {
  // formatedobj for formating the object data {}
  const formatedObj = (data: any) => {
    let formatedtxt: any = {};
    for (let key in data) {
      let newKey = key
        .split("_")
        .filter((Word: string) => Word !== "_")
        .map(
          (word: string) =>
            word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join("");
      // adding value to the newKey from item[key]
      formatedtxt[newKey] = data[key];
    }
    return formatedtxt;
  };
  // formatedArray for formating the array data []
  const formatedArray = (item: any) => {
    // console.log(item)
    let formated = item.fields.map((item: any) => {
      return formatedObj(item);
    });
    return formated;
  };

  const boldTextInSheet = (sheet: any) => {
    const range = XLSX.utils.decode_range(sheet["!ref"]!);
    const headerRow = range.s.r; // 0 → first row

    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: headerRow, c: C });
      const cell = sheet[cellAddress];
      if (cell) {
        cell.s = {
          font: { bold: true }, // make header bold
          fill: { fgColor: { rgb: "FF87CEEB" } },
        };
      }
    }
    return sheet;
  };

  const workbook = XLSX.utils.book_new(); // creating workbook here
  let worksheet;
  console.log("data", data);
  // console.log('header',header)
  const formatedHeader = formatedObj(header);

  // console.log("formatec", formatedHeader);
  const worksheet2 = XLSX.utils.json_to_sheet([formatedHeader]);

  boldTextInSheet(worksheet2);
  XLSX.utils.book_append_sheet(workbook, worksheet2, "Summary");

  for (let obj of data) {
    let formatedObj = formatedArray(obj);
    // console.log('formatedobj',formatedObj)
    worksheet = XLSX.utils.json_to_sheet(formatedObj);

    boldTextInSheet(worksheet);

    XLSX.utils.book_append_sheet(workbook, worksheet, `${obj.table_name}`); // each sheet appending to the workbook
  }

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
    cellStyles: true,
  });
  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  saveAs(blob, `${filename}.xlsx`);
};
