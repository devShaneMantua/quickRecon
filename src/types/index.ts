export interface CSVFile {
  name: string;
  size: number;
  data: any[];
  headers: string[];
}

export interface FieldMapping {
  identifier: string;
  tradeDate: string;
  side: string;
  quantity: string;
  price: string;
}

export interface ComparisonResult {
  status: 'matched' | 'value_mismatch' | 'missing_in_broker' | 'missing_in_internal';
  brokerRow?: any;
  internalRow?: any;
  differences?: string[];
}

export type SideCode = 'B' | 'S' | 'SS' | 'C' | 'BC' | 'BUY' | 'SELL' | 'SELL_SHORT' | 'BUY_TO_COVER';