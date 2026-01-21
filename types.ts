
export enum DocType {
  UNIVERSAL = 'universal',
  SCORE = 'score',
  DOCUMENT = 'document',
  SPREADSHEET = 'spreadsheet',
  PRESENTATION = 'presentation'
}

export interface LuminaDoc {
  id: string;
  title: string;
  type: DocType;
  content: string;
  updatedAt: number;
  metadata?: {
    theme?: string;
    lastSlide?: number;
    zoom?: number;
  };
}
