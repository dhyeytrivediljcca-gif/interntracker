import ExcelJS from "exceljs";

export interface ExportColumn {
  header: string;
  key: string;
  width?: number;
}

export function generateCsvBuffer(
  columns: ExportColumn[],
  rows: Array<Record<string, unknown>>
): Buffer {
  const escapeCell = (val: unknown): string => {
    const str = val === null || val === undefined ? "" : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [];
  lines.push(columns.map((c) => escapeCell(c.header)).join(","));
  for (const row of rows) {
    lines.push(columns.map((c) => escapeCell(row[c.key])).join(","));
  }
  return Buffer.from("\uFEFF" + lines.join("\r\n"), "utf8");
}

export async function generateExcelBuffer(params: {
  sheetName: string;
  title: string;
  columns: ExportColumn[];
  rows: Array<Record<string, unknown>>;
}): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "InternTrack";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(params.sheetName.slice(0, 31));

  // Title row
  sheet.addRow([params.title]);
  sheet.getRow(1).font = { bold: true, size: 13, color: { argb: "FF172033" } };
  sheet.addRow([`Generated on: ${new Date().toLocaleString()}`]);
  sheet.getRow(2).font = { size: 10, color: { argb: "FF64748B" } };
  sheet.addRow([]);

  // Headers on row 4
  const headerRow = sheet.addRow(params.columns.map((c) => c.header));
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF2563EB" },
    };
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = {
      bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
    };
  });
  headerRow.height = 24;

  // Set column widths
  params.columns.forEach((col, index) => {
    const column = sheet.getColumn(index + 1);
    column.width = col.width ?? 22;
  });

  // Data rows
  for (const row of params.rows) {
    const values = params.columns.map((c) => row[c.key] ?? "");
    const added = sheet.addRow(values);
    added.alignment = { vertical: "middle", wrapText: true };
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
