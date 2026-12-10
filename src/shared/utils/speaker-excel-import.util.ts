import * as XLSX from 'xlsx';
import { SUMMIT_SPEAKER_COLUMNS } from '@shared/models/features/summit/summit-shared-model/summit-speaker-columns';
import { SummitExternalSpeakerModel } from '@shared/models/features/summit/summit-shared-model/summit-shared-external-speaker';

function normalizeHeader(header: string): string {
  return header
    .normalize('NFKC')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ـ/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function importSpeakerRows(rows: Record<string, unknown>[]): SummitExternalSpeakerModel[] {
  return rows.flatMap((row) => {
    const values = new Map(
      Object.entries(row).map(([header, value]) => [
        normalizeHeader(header),
        String(value ?? '').trim(),
      ])
    );
    const fields = Object.fromEntries(
      SUMMIT_SPEAKER_COLUMNS.map((column) => [
        column.field,
        column.headers.map((header) => values.get(normalizeHeader(header))).find(Boolean) ?? '',
      ])
    );
    if (!Object.values(fields).some(Boolean)) return [];

    const speaker = Object.assign(new SummitExternalSpeakerModel(), fields);
    speaker.fullName = [speaker.firstName, speaker.secondName, speaker.thirdName, speaker.lastName]
      .filter(Boolean)
      .join(' ');
    return [speaker];
  });
}

/** Lookup and other worksheets are never imported as speaker records. */
export function importSpeakerWorkbook(content: ArrayBuffer): SummitExternalSpeakerModel[] {
  const workbook = XLSX.read(content, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) return [];

  // Preserve display formatting (zero padding and Hijri dates), but never import
  // rounded scientific notation in place of the cell's complete numeric value.
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '', raw: false });
  const rawRows = new Map(
    XLSX.utils
      .sheet_to_json<Record<string, unknown>>(sheet, { defval: '', raw: true })
      .map((row) => [row['__rowNum__'], row])
  );
  rows.forEach((row) => {
    const rawRow = rawRows.get(row['__rowNum__']);
    Object.entries(row).forEach(([header, value]) => {
      const rawValue = rawRow?.[header];
      if (typeof rawValue === 'number' && /^[+-]?\d+(?:\.\d+)?e[+-]?\d+$/i.test(String(value))) {
        row[header] = String(rawValue);
      }
    });
  });
  return importSpeakerRows(rows);
}
