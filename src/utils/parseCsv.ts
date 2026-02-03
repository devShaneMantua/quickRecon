import Papa from 'papaparse';
import type { CSVFile } from '../types';

export function parseCsvFile(file: File): Promise<CSVFile> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        const data = (results.data as any[]).filter(Boolean);
        const headers = (results.meta.fields || []).map((h) => String(h));
        resolve({ name: file.name, size: file.size, data, headers });
      },
      error: (err) => reject(err),
    });
  });
}
