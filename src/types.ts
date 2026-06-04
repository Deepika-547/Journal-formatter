/**
 * Types shared between Client and Server for the Journal Formatter application.
 */

export interface Section {
  heading: string;
  content: string;
}

export interface PaperData {
  title: string;
  authors: string;
  affiliations?: string;
  abstract: string;
  keywords?: string;
  sections: Section[];
  references: string[];
}

export interface FormattingRules {
  name: string;
  fontFamily: string;
  fontSizeBase: number; // in pt
  lineSpacing: number;  // multiplier
  columnCount: 1 | 2;
  titleSize: number;    // in pt
  authorSize: number;   // in pt
  abstractSize: number; // in pt
  heading1Size: number; // in pt
  heading2Size: number; // in pt
  margins: {
    top: number;    // in points
    bottom: number;
    left: number;
    right: number;
  };
  headingStyle: 'uppercase' | 'numbered' | 'bold-only';
  referencesStyle: 'numeric' | 'author-year';
}

export interface ConversionRequest {
  paperText: string;
  paperFileName?: string;
  templateType: 'ieee' | 'elsevier' | 'custom';
  customTemplateText?: string;
  customFormattingRules?: Partial<FormattingRules>;
}

export interface ConversionResponse {
  success: boolean;
  error?: string;
  paperData?: PaperData;
  rulesApplied?: FormattingRules;
  downloadUrl?: string; // route to fetch the generated file
}
