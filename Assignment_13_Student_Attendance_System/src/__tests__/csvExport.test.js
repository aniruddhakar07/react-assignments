import { describe, expect, it } from 'vitest';
import {
  buildCsvString,
  escapeCsvCell,
  formatMonthLabel,
  formatShortDate,
} from '../utils/csvExport';

describe('csvExport (RFC 4180 quoting, formula-injection neutralization & date formatters)', () => {
  it('builds UTF-8 BOM CRLF CSV with proper RFC 4180 quoting and escaping', () => {
    const headers = [
      { key: 'studentId', label: 'Student ID' },
      { key: 'name', label: 'Name' },
      { key: 'note', label: 'Remark' },
      { label: 'Computed', accessor: (r) => `${r.score}%` },
    ];
    const rows = [
      {
        studentId: 'BCA-001',
        name: 'Sharma, "Aarav"',
        note: 'Line 1\nLine 2',
        score: 92.5,
      },
      {
        studentId: 'BCA-002',
        name: null,
        note: undefined,
        score: 100,
      },
    ];

    const csv = buildCsvString(headers, rows);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const lines = csv.slice(1).split('\r\n');
    expect(lines[0]).toBe('Student ID,Name,Remark,Computed');
    expect(lines[1]).toBe('BCA-001,"Sharma, ""Aarav""","Line 1\nLine 2",92.5%');
    expect(lines[2]).toBe('BCA-002,,,100%');
  });

  it('neutralizes CSV formula injection for leading =, +, -, @, tab, and CR in string cells', () => {
    expect(escapeCsvCell('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
    expect(escapeCsvCell('+cmd|"/C calc"!A0')).toBe(`"'+cmd|""/C calc""!A0"`);
    expect(escapeCsvCell('-2+3')).toBe("'-2+3");
    expect(escapeCsvCell('@IMPORTXML("http://evil")')).toBe(`"'@IMPORTXML(""http://evil"")"`);
    expect(escapeCsvCell('\tmalicious')).toBe("'\tmalicious");
    expect(escapeCsvCell('\r=1+1')).toBe(`"'\r=1+1"`);

    // Safe strings and numeric values stay unaltered
    expect(escapeCsvCell('Regular Remark')).toBe('Regular Remark');
    expect(escapeCsvCell(85)).toBe('85');
    expect(escapeCsvCell(-5)).toBe('-5');
  });

  it('formats YYYY-MM and YYYY-MM-DD labels cleanly with safe fallbacks', () => {
    expect(formatMonthLabel('2026-11')).toBe('Nov 2026');
    expect(formatMonthLabel('invalid')).toBe('invalid');
    expect(formatMonthLabel('')).toBe('Unknown');

    expect(formatShortDate('2026-12-02')).toBe('Dec 02, 2026');
    expect(formatShortDate('bad-date')).toBe('bad-date');
    expect(formatShortDate('')).toBe('—');
  });
});
