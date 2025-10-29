import "../App.css";
import ReactToPdf from "react-to-pdf";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import excel from "../../public/excel-logo.svg";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Flag, Scale, X } from "lucide-react";
import { useRef, useState } from "react";
import { ExcelToDownload } from "./ExcelToDownload";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PdfToDownload } from "./PdfToDownload";
import { PdfDownload } from "./PdfDownload";
import html2canvas from "html2canvas-oklch";
import domtoimage from "dom-to-image-more";
import { toPng } from "html-to-image";

import jsPDF from "jspdf";
import { PDFDownload } from "./PDFDownloadUI";

interface ValidationData {
  data: [] | any;
}
interface DrilldownData {
  field: any;
  tableName: string;
  tableDesc: string;
  sourceInfo: string;
  sourceField: string;
  targetInfo: string;
  targetField: string;
}
const ValidationReport = ({ data }: ValidationData) => {
  const [filter, setFilter] = useState<"all" | "pass" | "fail">("all");
  const [drilldownModal, setDrilldownModal] = useState<DrilldownData | null>(
    null
  );
  const componentRef = useRef<HTMLDivElement>(null!);
  // const {header,field_summary,table_wise_data,rule_wise_summary} = data
  // console.log(data[0]);
  const { header, field_summary, rule_wise_summary, table_wise_data } =
    data[0] ?? {};
  //   console.log(header);
  //   console.log(field_summary)
  // console.log(table_wise_data)
  const formatValue = (value: any): string => {
    // here formating to string
    if (value === null || value === undefined || value === "") return "-";
    if (typeof value === "number") return value.toLocaleString();
    return String(value);
  };

  // const handleDownload = async () => {
  //   const printArea = document.createElement("div");
  //   printArea.innerHTML = componentRef.current?.innerHTML || "";
  //   printArea.style.position = "absolute";
  //   // printArea.style.left = "-9999px";
  //   printArea.style.width = "794px"; // A4 width
  //   // printArea.style.padding = "1px";
  //   printArea.style.boxSizing = "border-box";
  //   printArea.style.backgroundColor = "#ffffff";
  //   printArea.style.color = "#000000";
  //   printArea.style.lineHeight = "1.4";
  //   printArea.style.margin = "0";
  //   printArea.style.boxShadow = "none";
  //   // printArea.style.padding = "0";
  //   printArea.style.fontSize = "12";
  //   printArea.style.height = `${componentRef.current?.scrollHeight}px`;
  //   printArea.querySelectorAll("*").forEach((e) => {
  //     const el = e as HTMLElement;
  //     el.style.overflow = "visible";
  //     el.style.maxHeight = "none";
  //   });
  //   // for removing emoj and img
  //   printArea.querySelectorAll("*").forEach((el: Element) => {
  //     el.childNodes.forEach((node: ChildNode) => {
  //       if (
  //         node.nodeType === Node.TEXT_NODE &&
  //         node.textContent &&
  //         node.textContent.includes("🖨️")
  //       ) {
  //         node.textContent = node.textContent.replace("🖨️", "").trim();
  //       }
  //     });
  //   });

  //   printArea.querySelectorAll("img").forEach((el) => {
  //     if (el.alt === "excel_logo" || el.src.includes("printer")) {
  //       el.remove();
  //     }
  //   });

  //   // printArea.querySelectorAll("img").forEach((el) => el.remove());
  //   // printArea.querySelectorAll("img").forEach((el) => {
  //   //   if (el.alt === "logo") {
  //   //     el.remove();
  //   //   }
  //   // });

  //   // Fix alignment & badges
  //   // const style = document.createElement("style");
  //   //   style.innerHTML = `
  //   //   * {
  //   //     box-sizing: border-box !important;
  //   //     vertical-align: middle !important;

  //   //   }

  //   //   table, td, th {
  //   //     vertical-align: middle !important;
  //   //     text-align: center !important;
  //   //   }

  //   //   .badge, .status-badge, [class*="Badge"] {
  //   //     display: inline-flex !important;
  //   //     align-items: center !important;
  //   //     justify-content: center !important;
  //   //     text-align: center !important;
  //   //     line-height: 1 !important;
  //   //     height: auto !important;
  //   //     padding: 4px 10px !important;
  //   //     border-radius: 6px !important;
  //   //     font-weight: 500 !important;
  //   //     white-space: nowrap !important;
  //   //     min-height: 22px !important;
  //   //   }

  //   //   .badge > *, .status-badge > * {
  //   //     margin: 0 !important;
  //   //     padding: 0 !important;
  //   //     display: inline-block !important;
  //   //   }
  //   // `;
  //   //   printArea.appendChild(style);

  //   document.body.appendChild(printArea);

  //   await new Promise((r) => setTimeout(r, 300)); // Wait for styles to apply

  //   try {
  //     //  Convert DOM to image
  //     const dataUrl = await toPng(printArea, {
  //       quality: 1,
  //       // bgcolor: "transparent",
  //       pixelRatio: 2.5,
  //       cacheBust: true,
  //       height: printArea.scrollHeight,

  //       // width: printArea.scrollWidth,
  //       // height: printArea.scrollHeight,
  //       style: {
  //         padding: "0",
  //         margin: "0",
  //         boxShadow: "none",
  //         background: "transparent",
  //         transform: "scale(1)",
  //         transformOrigin: "top left",
  //       },
  //     });

  //     //  Generate PDF
  //     const pdf = new jsPDF("p", "mm", "a4");
  //     const pageWidth = pdf.internal.pageSize.getWidth();
  //     const pageHeight = pdf.internal.pageSize.getHeight();

  //     const img = new Image();
  //     img.src = dataUrl;

  //     await new Promise((resolve) => {
  //       img.onload = () => {
  //         const imgWidth = pageWidth - 10; // margins
  //         const imgHeight = (img.height * imgWidth) / img.width;
  //         let heightLeft = imgHeight;
  //         let position = 0;

  //         pdf.addImage(img, "PNG", 5, position + 5, imgWidth, imgHeight);
  //         heightLeft -= pageHeight;

  //         while (heightLeft > 0) {
  //           position = heightLeft - imgHeight;
  //           pdf.addPage();
  //           pdf.addImage(img, "PNG", 5, position + 5, imgWidth, imgHeight);
  //           heightLeft -= pageHeight;
  //         }

  //         pdf.save("ValidationReport.pdf");
  //         resolve(true);
  //       };
  //     });
  //   } catch (error) {
  //     console.error("PDF download failed:", error);
  //   } finally {
  //     document.body.removeChild(printArea);
  //   }
  // };
  let totalCount = 0;
  let passedCount = 0;
  let failedCount = 0;
  // console.log("rule", rule_wise_summary);
  rule_wise_summary?.rows?.forEach((rule: any) => {
    totalCount++;
    if (rule.overall_status === "PASS") passedCount++;
    else if (rule.overall_status === "FAIL") failedCount++;
  });

  const parseSourceVsTarget = (
    svt: string,
    tableName: string,
    targetTables: string
  ) => {
    if (!svt || !svt.includes("_vs_")) {
      return {
        sourceInfo: tableName,
        targetInfo: targetTables || "-",
        sourceField: "",
        targetField: "",
      };
    }

    const parts = svt.split("_vs_");
    let sourceInfo = tableName;
    let targetInfo = targetTables || "-";
    let sourceField = "";
    let targetField = "";

    if (parts[0].includes(".")) {
      const sourceParts = parts[0].split(".");
      sourceInfo = sourceParts[0];
      sourceField = sourceParts[1];
    } else {
      sourceField = parts[0];
    }

    if (parts[1].includes(".")) {
      const targetParts = parts[1].split(".");
      targetInfo = targetParts[0];
      targetField = targetParts[1];
    } else if (parts[1] === "CONSTANT") {
      targetInfo = "CONSTANT";
      targetField = "Fixed Value";
    } else {
      targetField = parts[1];
    }

    return { sourceInfo, targetInfo, sourceField, targetField };
  };

  const hasFailed = field_summary?.rows?.some(
    (row: any) => row["Overall Status"] === "Failed"
  );
  const overallResult = hasFailed ? "fail" : "pass";

  const formatDateTime = (dateStr: string | undefined): string => {
    if (!dateStr) return "-";
    try {
      const date = new Date(dateStr);
      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  // Get rule IDs to show based on filter
  const getVisibleRuleIds = (): Set<string> => {
    if (filter === "all") {
      return new Set(rule_wise_summary?.rows?.map((rule: any) => rule.rule_id));
    }
    return new Set(
      rule_wise_summary?.rows
        .filter((rule: any) =>
          filter === "pass"
            ? rule.overall_status === "PASS"
            : rule.overall_status === "FAIL"
        )
        .map((rule: any) => rule.rule_id)
    );
  };

  const openDrilldown = (field: any, tableData: any) => {
    const svt = field.source_vs_target || "";
    const parsed = parseSourceVsTarget(
      svt,
      tableData.table_name,
      tableData.target_tables
    );

    setDrilldownModal({
      field,
      tableName: tableData.table_name,
      tableDesc: tableData.table_description,
      sourceInfo: parsed.sourceInfo,
      sourceField: parsed.sourceField,
      targetInfo: parsed.targetInfo,
      targetField: parsed.targetField,
    });
  };

  const visibleRuleIds = getVisibleRuleIds();

  const shouldShowTable = (tableData: any): boolean => {
    if (filter === "all") return true;

    const fields = tableData.fields || [];
    const hasMatch = fields.some((field: any) => {
      const ruleId = field.rule_name || "";
      return visibleRuleIds.has(ruleId);
    });

    return hasMatch;
  };

  const shouldShowRow = (field: any): boolean => {
    if (filter === "all") return true;
    const ruleId = field.rule_name || "";
    return visibleRuleIds.has(ruleId);
  };
  // console.log("ref", componentRef);
  return (
    <div>
      <Dialog open={true}>
        <DialogContent
          className="min-w-[98vw] h-[96vh]  flex flex-col p-0 overflow-visible"
          id="pdfContent"
          ref={componentRef}
        >
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-base font-bold">
                  Validation Results
                </DialogTitle>
                <div className="flex items-center gap-2">
                  <button
                    // onClick={() => filterResults('all')}
                    className={`px-3 py-1 rounded text-sm font-semibold transition-all border-2 ${
                      filter === "all"
                        ? "bg-indigo-500 text-white border-indigo-600"
                        : "bg-white border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                    }`}
                  >
                    ALL - {totalCount}
                  </button>
                  <button
                    // onClick={() => filterResults('pass')}
                    className={`px-3 py-1 rounded text-sm font-semibold transition-all border-2 ${
                      filter === "pass"
                        ? "bg-green-500 text-white border-green-600"
                        : "bg-white border-green-300 text-green-700 hover:bg-green-50"
                    }`}
                  >
                    PASSED - {passedCount}
                  </button>
                  <button
                    // onClick={() => filterResults('fail')}
                    className={`px-3 py-1 rounded text-sm font-semibold transition-all border-2 ${
                      filter === "fail"
                        ? "bg-red-500 text-white border-red-600"
                        : "bg-white border-red-300 text-red-700 hover:bg-red-50"
                    }`}
                  >
                    FAILED - {failedCount}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-center mr-10">
                {/* <ReactToPdf targetRef={componentRef} filename="example.pdf">
                  {({ toPdf }) => (
                    <button onClick={toPdf} style={{ marginTop: "20px" }}>
                      Download PDF
                    </button>
                  )}
                </ReactToPdf> */}
                <Tooltip>
                  <TooltipTrigger
                    className="cursor-pointer px-2 h-7"
                    onClick={async () => {
                      // PdfToDownload(table_wise_data, "tableData");
                      // if (componentRef.current) {
                      //   await PdfDownload(componentRef);
                      // }
                      if (componentRef.current) await PDFDownload(componentRef);
                    }}
                  >
                    🖨️
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>PDF download</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    className=" h-7 px-2 flex items-center cursor-pointer"
                    onClick={() => {
                      ExcelToDownload(
                        table_wise_data,
                        header,
                        "table wise data"
                      );
                    }}
                  >
                    <img src={excel} alt="excel_logo" width={22} height={22} />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>EXCEL download</p>
                  </TooltipContent>
                </Tooltip>
                <Button
                  variant="ghost"
                  size="sm"
                  // onClick={onClose}
                  className="text-transparent hover:bg-white/20 h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          <Card className="p-0">
            <CardContent className="text-[10px] p-3">
              <div className="grid grid-cols-4">
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Validation ID:
                  </span>
                  <span className="text-gray-800 text-[10px]">
                    {header?.validation_id || "-"}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Description:
                  </span>
                  <span className="text-gray-800">
                    {header?.validation_description || "-"}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Executed By:
                  </span>
                  <span className="text-gray-800">
                    {header?.executed_by || "-"}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Date/Time:
                  </span>
                  <span className="text-gray-800">
                    {formatDateTime(header?.execution_date_time)}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Application:
                  </span>
                  <span className="text-gray-800">
                    {header?.application_label || "-"}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Module:
                  </span>
                  <span className="text-gray-800">{header?.module || "-"}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Transaction Code:
                  </span>
                  <span className="text-gray-800">{header?.tcode || "-"}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Input Document:
                  </span>
                  <span className="text-gray-800">
                    {header?.input_document || "-"}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Execution Time:
                  </span>
                  <span className="text-gray-800">
                    {header?.execution_time
                      ? `${
                          typeof header?.execution_time === "number"
                            ? header?.execution_time.toFixed(3)
                            : header?.execution_time
                        }s`
                      : "-"}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Job ID:
                  </span>
                  <span className="text-gray-800">{header?.job_id || "-"}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px]">
                    Test Cycle:
                  </span>
                  <span className="text-gray-800">
                    {header?.test_cycle || "-"}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">
                    Overall Result:
                  </span>
                  <Badge
                    className={`ml-1 text-xs h-4 px-2 ${
                      overallResult === "pass"
                        ? "bg-green-100 text-green-700 border-green-300"
                        : "bg-red-100 text-red-700 border-red-300"
                    }`}
                  >
                    {overallResult.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="flex-1 overflow-y-auto px-2 pb-2 pt-2">
            {table_wise_data?.map((tableData: any, idx: number) => {
              const tableKeys = Object.entries(tableData?.table_keys || {})
                .map(([k, v]) => `${k}: ${v}`)
                .join(", ");
              // console.log("tk", tableKeys);
              return (
                <Card key={idx} className="mb-1 overflow-hidden p-1 gap-0">
                  {/* Table Header */}
                  <div className="bg-sky-100 px-3 py-2 border-b">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-semibold text-blue-700">
                        Dataset {tableData.dataset} ({tableData.table_name})
                      </span>
                      <span className="text-gray-400">|</span>
                      <span className="text-gray-700">
                        {tableData.table_description}
                      </span>
                      <span className="text-gray-400">|</span>
                      <span className="text-xs italic text-gray-600">
                        Keys: {tableKeys}
                      </span>
                    </div>
                  </div>

                  {/* Table Content */}
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-100">
                          {(tableData.columns || []).map((col: string) => (
                            <TableHead
                              key={col}
                              className="font-semibold text-gray-700 text-xs py-2 px-2 bg-gray-100"
                            >
                              {col}
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(tableData.fields || []).map(
                          (field: any, fieldIdx: number) => {
                            if (!shouldShowRow(field)) return null;

                            const resultClass =
                              field.result?.toLowerCase() || "";
                            const svt = field.source_vs_target || "";
                            const parsed = parseSourceVsTarget(
                              svt,
                              tableData.table_name,
                              tableData.target_tables
                            );

                            let actualValueCell: React.ReactNode = formatValue(
                              field.actual_value
                            );
                            if (field.drilldown) {
                              actualValueCell = (
                                <button
                                  onClick={() =>
                                    openDrilldown(field, tableData)
                                  }
                                  className="text-indigo-600 underline hover:text-indigo-800"
                                >
                                  {formatValue(field.actual_value)} (
                                  {field.drilldown.rows.length} details)
                                </button>
                              );
                            }

                            return (
                              <TableRow
                                key={fieldIdx}
                                data-result={resultClass}
                                className="hover:bg-blue-50/50"
                              >
                                <TableCell className="py-1 px-2">
                                  <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                    <Badge
                                      variant="outline"
                                      className="bg-green-50 text-green-700 border-green-300 text-xs px-1 py-0"
                                    >
                                      {parsed.sourceInfo}.{parsed.sourceField}
                                    </Badge>
                                    <span className="text-indigo-600 font-bold text-xs">
                                      →
                                    </span>
                                    {parsed.targetInfo === "CONSTANT" ? (
                                      <Badge
                                        variant="outline"
                                        className="bg-blue-50 text-blue-700 border-blue-300 text-xs px-1 py-0"
                                      >
                                        CONSTANT
                                      </Badge>
                                    ) : (
                                      <Badge
                                        variant="outline"
                                        className="bg-blue-50 text-blue-700 border-blue-300 text-xs px-1 py-0"
                                      >
                                        {parsed.targetInfo}.{parsed.targetField}
                                      </Badge>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="text-xs py-1 px-2">
                                  {field.field_text || "-"}
                                </TableCell>
                                <TableCell className="text-xs py-1 px-2">
                                  {actualValueCell}
                                </TableCell>
                                <TableCell className="py-1 px-2">
                                  <Badge
                                    variant="outline"
                                    className="bg-gray-50 text-gray-700 border-gray-300 text-xs font-mono px-1 py-0"
                                  >
                                    {field.validation || "-"}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-xs py-1 px-2">
                                  {formatValue(field.expected_value)}
                                </TableCell>
                                <TableCell className="py-1 px-2">
                                  <Badge
                                    variant={
                                      resultClass === "pass"
                                        ? "secondary"
                                        : "destructive"
                                    }
                                    className={`text-xs px-1 py-0 ${
                                      resultClass === "pass"
                                        ? "bg-green-100 text-green-700 border-green-300"
                                        : "bg-red-100 text-red-700 border-red-300"
                                    }`}
                                  >
                                    {field.result || "-"}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          }
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </Card>
              );
            })}
          </div>

          <DialogDescription></DialogDescription>
        </DialogContent>
      </Dialog>

      {/* Drilldown Modal */}
      {drilldownModal && (
        <Dialog
          open={!!drilldownModal}
          onOpenChange={() => setDrilldownModal(null)}
        >
          <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>
                Validation Details: {drilldownModal.sourceInfo}.
                {drilldownModal.sourceField} → {drilldownModal.targetInfo}.
                {drilldownModal.targetField}
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto">
              {/* Info Section */}
              <Card className="mb-4">
                <CardContent className="p-4 text-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Source Table:
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-green-50 text-green-700 border-green-300"
                    >
                      {drilldownModal.sourceInfo}
                    </Badge>
                    <span className="text-gray-600 text-xs ml-2">
                      ({drilldownModal.tableDesc})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Field Name:
                    </span>
                    <span className="text-gray-800 font-medium">
                      {drilldownModal.field.field || drilldownModal.sourceField}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Field Text:
                    </span>
                    <span className="text-gray-800">
                      {drilldownModal.field.field_text || "-"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Source Field:
                    </span>
                    <span className="text-gray-800">
                      {drilldownModal.sourceInfo}.{drilldownModal.sourceField}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Source Aggregated:
                    </span>
                    <span className="text-gray-800">
                      {formatValue(drilldownModal.field.actual_value)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Target Table:
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-blue-50 text-blue-700 border-blue-300"
                    >
                      {drilldownModal.targetInfo}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Target Field:
                    </span>
                    <span className="text-gray-800">
                      {drilldownModal.targetInfo}.{drilldownModal.targetField}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Target Value:
                    </span>
                    <span className="text-gray-800">
                      {formatValue(drilldownModal.field.expected_value)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">
                      Status:
                    </span>
                    <Badge
                      variant={
                        drilldownModal.field.result === "PASS"
                          ? "secondary"
                          : "destructive"
                      }
                      className={`text-xs ${
                        drilldownModal.field.result === "PASS"
                          ? "bg-green-100 text-green-700 border-green-300"
                          : "bg-red-100 text-red-700 border-red-300"
                      }`}
                    >
                      {drilldownModal.field.result}
                    </Badge>
                  </div>
                  {drilldownModal.field.error_message && (
                    <div className="flex items-start gap-2">
                      <span className="font-semibold text-gray-600 min-w-[140px]">
                        Error Message:
                      </span>
                      <span className="text-red-700 text-sm">
                        {drilldownModal.field.error_message}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Drilldown Table */}
              <Table>
                <TableHeader className="bg-indigo-600">
                  <TableRow>
                    {(drilldownModal.field.drilldown.columns || []).map(
                      (col: string) => (
                        <TableHead
                          key={col}
                          className="text-white font-semibold"
                        >
                          {col}
                        </TableHead>
                      )
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(drilldownModal.field.drilldown.rows || []).map(
                    (row: any, rowIdx: number) => (
                      <TableRow key={rowIdx} className="hover:bg-blue-50">
                        {(drilldownModal.field.drilldown.columns || []).map(
                          (col: string) => {
                            const normalizedCol = col.toLowerCase().trim();
                            const key = normalizedCol.replace(/\s+/g, "_");

                            // Try multiple possible key formats
                            let rowValue = row[key]; // Try exact key first
                            if (rowValue === undefined) {
                              // Try common variations
                              const variations = [
                                normalizedCol.replace(/\s+/g, ""), // 'source value' -> 'sourcevalue'
                                normalizedCol.replace(/\s+/g, "_"), // 'source value' -> 'source_value'
                                normalizedCol.replace(/\s+/g, "-"), // 'source value' -> 'source-value'
                              ];
                              for (const variation of variations) {
                                if (row.hasOwnProperty(variation)) {
                                  rowValue = row[variation];
                                  break;
                                }
                              }

                              // Fallback: check all keys in row
                              if (rowValue === undefined) {
                                const rowKeys = Object.keys(row);
                                const matchingKey = rowKeys.find(
                                  (k) =>
                                    k.toLowerCase().replace(/[\s\-_]/g, "") ===
                                    normalizedCol.replace(/[\s\-_]/g, "")
                                );
                                if (matchingKey) {
                                  rowValue = row[matchingKey];
                                }
                              }
                            }

                            return (
                              <TableCell
                                key={`${rowIdx}-${col}`}
                                className="text-sm"
                              >
                                {formatValue(rowValue)}
                              </TableCell>
                            );
                          }
                        )}
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>

              {/* Summary Row - Show comparison result */}
              <div className="mt-3 p-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-700">
                      Comparison:
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white px-2 py-1 border-blue-300 text-xs font-mono"
                    >
                      {formatValue(drilldownModal.field.actual_value)}{" "}
                      {drilldownModal.field.validation === "EQ"
                        ? "="
                        : drilldownModal.field.validation || ""}{" "}
                      {formatValue(drilldownModal.field.expected_value)}
                    </Badge>
                  </div>
                  <Badge
                    variant={
                      drilldownModal.field.result === "PASS"
                        ? "secondary"
                        : "destructive"
                    }
                    className={`text-xs ${
                      drilldownModal.field.result === "PASS"
                        ? "bg-green-100 text-green-700 border-green-300"
                        : "bg-red-100 text-red-700 border-red-300"
                    }`}
                  >
                    {drilldownModal.field.result}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 border-l-4 border-indigo-600 text-sm">
                <strong>Total Detail Records:</strong>{" "}
                {drilldownModal.field.drilldown.rows.length}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
export default ValidationReport;
