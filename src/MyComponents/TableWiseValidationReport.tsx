
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { X, Eye } from 'lucide-react';

interface TableWiseReportProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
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

const formatValue = (value: any): string => {
  if (value === null || value === undefined || value === '') return '-';
  if (typeof value === 'number') return value.toLocaleString();
  return String(value);
};

const formatDateTime = (dateStr: string | undefined): string => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

const TableWiseValidationReport: React.FC<TableWiseReportProps> = ({ isOpen, onClose, data }) => {
  const [filter, setFilter] = useState<'all' | 'pass' | 'fail'>('all');
  const [drilldownModal, setDrilldownModal] = useState<DrilldownData | null>(null);

  const filterResults = (filterType: 'all' | 'pass' | 'fail') => {
    setFilter(filterType);
  };

  if (!data || !isOpen) return null;
  console.log(data)
  const header = data[0].header || {};
  const tableWiseData = data[0].table_wise_data || [];
  const fieldSummary = data[0].field_summary?.rows || [];
  const ruleWiseSummary = data[0].rule_wise_summary?.rows || [];
  console.log()

  // Calculate summary stats from rule_wise_summary instead of counting fields
  let totalCount = 0;
  let passedCount = 0;
  let failedCount = 0;

  ruleWiseSummary.forEach((rule: any) => {
    totalCount++;
    if (rule.overall_status === 'PASS') passedCount++;
    else if (rule.overall_status === 'FAIL') failedCount++;
  });

  const hasFailed = fieldSummary.some((row: any) => row['Overall Status'] === 'Failed');
  const overallResult = hasFailed ? 'fail' : 'pass';

  const parseSourceVsTarget = (svt: string, tableName: string, targetTables: string) => {
    if (!svt || !svt.includes('_vs_')) {
      return { sourceInfo: tableName, targetInfo: targetTables || '-', sourceField: '', targetField: '' };
    }

    const parts = svt.split('_vs_');
    let sourceInfo = tableName;
    let targetInfo = targetTables || '-';
    let sourceField = '';
    let targetField = '';

    if (parts[0].includes('.')) {
      const sourceParts = parts[0].split('.');
      sourceInfo = sourceParts[0];
      sourceField = sourceParts[1];
    } else {
      sourceField = parts[0];
    }

    if (parts[1].includes('.')) {
      const targetParts = parts[1].split('.');
      targetInfo = targetParts[0];
      targetField = targetParts[1];
    } else if (parts[1] === 'CONSTANT') {
      targetInfo = 'CONSTANT';
      targetField = 'Fixed Value';
    } else {
      targetField = parts[1];
    }

    return { sourceInfo, targetInfo, sourceField, targetField };
  };

  const openDrilldown = (field: any, tableData: any) => {
    const svt = field.source_vs_target || '';
    const parsed = parseSourceVsTarget(svt, tableData.table_name, tableData.target_tables);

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

  // Get rule IDs to show based on filter
  const getVisibleRuleIds = (): Set<string> => {
    if (filter === 'all') {
      return new Set(ruleWiseSummary.map((rule: any) => rule.rule_id));
    }
    return new Set(
      ruleWiseSummary
        .filter((rule: any) => filter === 'pass' ? rule.overall_status === 'PASS' : rule.overall_status === 'FAIL')
        .map((rule: any) => rule.rule_id)
    );
  };

  const visibleRuleIds = getVisibleRuleIds();

  const shouldShowTable = (tableData: any): boolean => {
    if (filter === 'all') return true;

    const fields = tableData.fields || [];
    const hasMatch = fields.some((field: any) => {
      const ruleId = field.rule_name || '';
      return visibleRuleIds.has(ruleId);
    });

    return hasMatch;
  };

  const shouldShowRow = (field: any): boolean => {
    if (filter === 'all') return true;
    const ruleId = field.rule_name || '';
    return visibleRuleIds.has(ruleId);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="min-w-[98vw] h-[96vh] p-0 flex flex-col overflow-hidden gap-1">
          {/* Header with Filter Buttons */}
          <DialogHeader className="px-1 py-1 bg-linear from-indigo-00 to-purple-200 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-base font-bold">Validation Results</DialogTitle>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => filterResults('all')}
                    className={`px-3 py-1 rounded text-sm font-semibold transition-all border-2 ${
                      filter === 'all' 
                        ? 'bg-indigo-500 text-white border-indigo-600' 
                        : 'bg-white border-indigo-300 text-indigo-700 hover:bg-indigo-50'
                    }`}
                  >
                    ALL - {totalCount}
                  </button>
                  <button
                    onClick={() => filterResults('pass')}
                    className={`px-3 py-1 rounded text-sm font-semibold transition-all border-2 ${
                      filter === 'pass' 
                        ? 'bg-green-500 text-white border-green-600' 
                        : 'bg-white border-green-300 text-green-700 hover:bg-green-50'
                    }`}
                  >
                    PASSED - {passedCount}
                  </button>
                  <button
                    onClick={() => filterResults('fail')}
                    className={`px-3 py-1 rounded text-sm font-semibold transition-all border-2 ${
                      filter === 'fail' 
                        ? 'bg-red-500 text-white border-red-600' 
                        : 'bg-white border-red-300 text-red-700 hover:bg-red-50'
                    }`}
                  >
                    FAILED - {failedCount}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                 <Button variant="ghost" size="sm" onClick={() => window.print()} className="text-white hover:bg-white/20 h-7 px-3 text-xs">
                  🖨️ Print
                </Button> 
                <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20 h-8 w-8 p-0">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          {/* General Info - Compact */}
          <Card className="mx-2 my-0 flex-shrink-0 p-2 gap-0">
            <CardContent className="p-1">
              {/* <h2 className="text-xs font-semibold text-indigo-600 mb-0.5">General Validation Information</h2> */}
              <div className="grid grid-cols-4 gap-x-4 gap-y-0.5 text-xs">
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Validation ID:</span>
                  <span className="text-gray-800 text-xs">{header?.validation_id || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Description:</span>
                  <span className="text-gray-800 text-xs">{header?.validation_description || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Executed By:</span>
                  <span className="text-gray-800 text-xs">{header?.executed_by || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Date/Time:</span>
                  <span className="text-gray-800 text-xs">{formatDateTime(header?.execution_date_time)}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Application:</span>
                  <span className="text-gray-800 text-xs">{header?.application_label || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Module:</span>
                  <span className="text-gray-800 text-xs">{header?.module || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Transaction Code:</span>
                  <span className="text-gray-800 text-xs">{header.tcode || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Input Document:</span>
                  <span className="text-gray-800 text-xs">{header.input_document || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Execution Time:</span>
                  <span className="text-gray-800 text-xs">
                    {header.execution_time ? `${typeof header.execution_time === 'number' ? header.execution_time.toFixed(3) : header.execution_time}s` : '-'}
                  </span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Job ID:</span>
                  <span className="text-gray-800 text-xs">{header.job_id || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Test Cycle:</span>
                  <span className="text-gray-800 text-xs">{header.test_cycle || '-'}</span>
                </div>
                <div className="flex py-0">
                  <span className="font-semibold text-gray-600 min-w-[100px] text-xs">Overall Result:</span>
                  <Badge 
                    className={`ml-1 text-xs h-4 px-2 ${
                      overallResult === 'pass' 
                        ? 'bg-green-100 text-green-700 border-green-300' 
                        : 'bg-red-100 text-red-700 border-red-300'
                    }`}
                  >
                    {overallResult.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto px-2 pb-2 pt-2">
            {tableWiseData.map((tableData: any, idx: number) => {
              if (!shouldShowTable(tableData)) return null;

              const tableKeys = Object.entries(tableData.table_keys || {})
                .map(([k, v]) => `${k}: ${v}`)
                .join(', ');
              const targetTables = tableData.target_tables || '-';

              return (
                <Card key={idx} className="mb-1 overflow-hidden p-1 gap-0">
                  {/* Table Header */}
                  <div className="bg-gradient-to-r from-blue-100 to-indigo-100 px-3 py-2 border-b">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-semibold text-blue-700">Dataset {tableData.dataset} ({tableData.table_name})</span>
                      <span className="text-gray-400">|</span>
                      <span className="text-gray-700">{tableData.table_description}</span>
                      <span className="text-gray-400">|</span>
                      <span className="text-xs italic text-gray-600">Keys: {tableKeys}</span>
                    </div>
                  </div>

                  {/* Table Content */}
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-100">
                          {(tableData.columns || []).map((col: string) => (
                            <TableHead key={col} className="font-semibold text-gray-700 text-xs py-2 px-2 bg-gray-100">
                              {col}
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(tableData.fields || []).map((field: any, fieldIdx: number) => {
                          if (!shouldShowRow(field)) return null;

                          const resultClass = field.result?.toLowerCase() || '';
                          const svt = field.source_vs_target || '';
                          const parsed = parseSourceVsTarget(svt, tableData.table_name, tableData.target_tables);

                          let actualValueCell: React.ReactNode = formatValue(field.actual_value);
                          if (field.drilldown) {
                            actualValueCell = (
                              <button
                                onClick={() => openDrilldown(field, tableData)}
                                className="text-indigo-600 underline hover:text-indigo-800"
                              >
                                {formatValue(field.actual_value)} ({field.drilldown.rows.length} details)
                              </button>
                            );
                          }

                          return (
                            <TableRow key={fieldIdx} data-result={resultClass} className="hover:bg-blue-50/50">
                              <TableCell className="py-1 px-2">
                                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300 text-xs px-1 py-0">
                                    {parsed.sourceInfo}.{parsed.sourceField}
                                  </Badge>
                                  <span className="text-indigo-600 font-bold text-xs">→</span>
                                  {parsed.targetInfo === 'CONSTANT' ? (
                                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 text-xs px-1 py-0">
                                      CONSTANT
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 text-xs px-1 py-0">
                                      {parsed.targetInfo}.{parsed.targetField}
                                    </Badge>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-xs py-1 px-2">{field.field_text || '-'}</TableCell>
                              <TableCell className="text-xs py-1 px-2">{actualValueCell}</TableCell>
                              <TableCell className="py-1 px-2">
                                <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-300 text-xs font-mono px-1 py-0">
                                  {field.validation || '-'}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-xs py-1 px-2">{formatValue(field.expected_value)}</TableCell>
                              <TableCell className="py-1 px-2">
                                <Badge
                                  variant={resultClass === 'pass' ? 'secondary' : 'destructive'}
                                  className={`text-xs px-1 py-0 ${
                                    resultClass === 'pass'
                                      ? 'bg-green-100 text-green-700 border-green-300'
                                      : 'bg-red-100 text-red-700 border-red-300'
                                  }`}
                                >
                                  {field.result || '-'}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </Card>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Drilldown Modal */}
      {drilldownModal && (
        <Dialog open={!!drilldownModal} onOpenChange={() => setDrilldownModal(null)}>
          <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>
                Validation Details: {drilldownModal.sourceInfo}.{drilldownModal.sourceField} →{' '}
                {drilldownModal.targetInfo}.{drilldownModal.targetField}
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto">
              {/* Info Section */}
              <Card className="mb-4">
                <CardContent className="p-4 text-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Source Table:</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                      {drilldownModal.sourceInfo}
                    </Badge>
                    <span className="text-gray-600 text-xs ml-2">({drilldownModal.tableDesc})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Field Name:</span>
                    <span className="text-gray-800 font-medium">{drilldownModal.field.field || drilldownModal.sourceField}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Field Text:</span>
                    <span className="text-gray-800">{drilldownModal.field.field_text || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Source Field:</span>
                    <span className="text-gray-800">
                      {drilldownModal.sourceInfo}.{drilldownModal.sourceField}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Source Aggregated:</span>
                    <span className="text-gray-800">{formatValue(drilldownModal.field.actual_value)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Target Table:</span>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                      {drilldownModal.targetInfo}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Target Field:</span>
                    <span className="text-gray-800">{drilldownModal.targetInfo}.{drilldownModal.targetField}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Target Value:</span>
                    <span className="text-gray-800">{formatValue(drilldownModal.field.expected_value)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-600 min-w-[140px]">Status:</span>
                    <Badge
                      variant={drilldownModal.field.result === 'PASS' ? 'secondary' : 'destructive'}
                      className={`text-xs ${
                        drilldownModal.field.result === 'PASS'
                          ? 'bg-green-100 text-green-700 border-green-300'
                          : 'bg-red-100 text-red-700 border-red-300'
                      }`}
                    >
                      {drilldownModal.field.result}
                    </Badge>
                  </div>
                  {drilldownModal.field.error_message && (
                    <div className="flex items-start gap-2">
                      <span className="font-semibold text-gray-600 min-w-[140px]">Error Message:</span>
                      <span className="text-red-700 text-sm">{drilldownModal.field.error_message}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Drilldown Table */}
              <Table>
                <TableHeader className="bg-indigo-600">
                  <TableRow>
                    {(drilldownModal.field.drilldown.columns || []).map((col: string) => (
                      <TableHead key={col} className="text-white font-semibold">
                        {col}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                      {(drilldownModal.field.drilldown.rows || []).map((row: any, rowIdx: number) => (
                        <TableRow key={rowIdx} className="hover:bg-blue-50">
                          {(drilldownModal.field.drilldown.columns || []).map((col: string) => {
                            const normalizedCol = col.toLowerCase().trim();
                            const key = normalizedCol.replace(/\s+/g, '_');
                            
                            // Try multiple possible key formats
                            let rowValue = row[key]; // Try exact key first
                            if (rowValue === undefined) {
                              // Try common variations
                              const variations = [
                                normalizedCol.replace(/\s+/g, ''), // 'source value' -> 'sourcevalue'
                                normalizedCol.replace(/\s+/g, '_'), // 'source value' -> 'source_value'
                                normalizedCol.replace(/\s+/g, '-'), // 'source value' -> 'source-value'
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
                                const matchingKey = rowKeys.find(k => 
                                  k.toLowerCase().replace(/[\s\-_]/g, '') === normalizedCol.replace(/[\s\-_]/g, '')
                                );
                                if (matchingKey) {
                                  rowValue = row[matchingKey];
                                }
                              }
                            }
                            
                            return (
                              <TableCell key={`${rowIdx}-${col}`} className="text-sm">
                                {formatValue(rowValue)}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                </TableBody>
              </Table>

              {/* Summary Row - Show comparison result */}
              <div className="mt-3 p-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-700">Comparison:</span>
                    <Badge variant="outline" className="bg-white px-2 py-1 border-blue-300 text-xs font-mono">
                      {formatValue(drilldownModal.field.actual_value)} {drilldownModal.field.validation === 'EQ' ? '=' : drilldownModal.field.validation || ''} {formatValue(drilldownModal.field.expected_value)}
                    </Badge>
                  </div>
                  <Badge
                    variant={drilldownModal.field.result === 'PASS' ? 'secondary' : 'destructive'}
                    className={`text-xs ${
                      drilldownModal.field.result === 'PASS'
                        ? 'bg-green-100 text-green-700 border-green-300'
                        : 'bg-red-100 text-red-700 border-red-300'
                    }`}
                  >
                    {drilldownModal.field.result}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 border-l-4 border-indigo-600 text-sm">
                <strong>Total Detail Records:</strong> {drilldownModal.field.drilldown.rows.length}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default TableWiseValidationReport;

