import { 
  Document, 
  Paragraph, 
  TextRun, 
  AlignmentType, 
  SectionType, 
  Packer,
  HeadingLevel,
  PageNumber
} from "docx";
import { PaperData, FormattingRules } from "../src/types.ts";

/**
 * Utility to convert points (pt) to half-points (or dxa where appropriate)
 * - docx size: defined in half-points (so 12pt is 24)
 * - docx margins & spacing: defined in dxa (twentieths of a point. 1pt = 20 dxa. 1 inch = 1440 dxa = 72pt)
 */
const ptToHalfPt = (pt: number) => Math.round(pt * 2);
const ptToDxa = (pt: number) => Math.round(pt * 20);
const inchToDxa = (inch: number) => Math.round(inch * 1440);

/**
 * Standard formatting presets
 */
export const IEEE_PRESET: FormattingRules = {
  name: "IEEE Template (Double-Column)",
  fontFamily: "Times New Roman",
  fontSizeBase: 10,
  lineSpacing: 1.0,
  columnCount: 2,
  titleSize: 24,
  authorSize: 11,
  abstractSize: 9,
  heading1Size: 10,
  heading2Size: 10,
  margins: {
    top: 54, // 0.75 inch = 54 pt
    bottom: 72, // 1.0 inch = 72 pt
    left: 45, // 0.625 inch = 45 pt
    right: 45
  },
  headingStyle: 'uppercase',
  referencesStyle: 'numeric'
};

export const ELSEVIER_PRESET: FormattingRules = {
  name: "Elsevier Template (Single-Column)",
  fontFamily: "Arial", // Elsevier commonly uses Arial or Times New Roman, we'll use Arial for contrast
  fontSizeBase: 11,
  lineSpacing: 1.15,
  columnCount: 1,
  titleSize: 20,
  authorSize: 12,
  abstractSize: 10,
  heading1Size: 12,
  heading2Size: 11,
  margins: {
    top: 72, // 1 inch
    bottom: 72,
    left: 72,
    right: 72
  },
  headingStyle: 'numbered',
  referencesStyle: 'numeric'
};

/**
 * Generates a DOCX document buffer from paper data and formatting rules
 */
export async function generateDocx(paper: PaperData, rules: FormattingRules): Promise<Buffer> {
  const font = rules.fontFamily;
  const isIEEE = rules.columnCount === 2;

  // Header and title are single-column (at the top)
  const titleChildren: any[] = [
    // Spacer top
    new Paragraph({
      spacing: { before: 240, after: 240 },
      children: []
    }),
    // Main Title
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: paper.title || "Untitled Paper",
          font: font,
          size: ptToHalfPt(rules.titleSize),
          bold: true
        })
      ]
    }),
    // Authors
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: paper.authors || "Anonymous Authors",
          font: font,
          size: ptToHalfPt(rules.authorSize),
          bold: false
        })
      ]
    })
  ];

  // Affiliations if present
  if (paper.affiliations) {
    titleChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 360 },
        children: [
          new TextRun({
            text: paper.affiliations,
            font: font,
            size: ptToHalfPt(rules.authorSize - 1.5),
            italics: true
          })
        ]
      })
    );
  }

  // Abstract section
  if (paper.abstract) {
    if (isIEEE) {
      // IEEE style abstract: bold "Abstract—" followed by abstract text in 9pt
      titleChildren.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { before: 240, after: 120 },
          indent: { left: ptToDxa(18), right: ptToDxa(18) }, // Indented abstract on sides
          children: [
            new TextRun({
              text: "Abstract—",
              font: font,
              size: ptToHalfPt(rules.abstractSize),
              bold: true,
              italics: true
            }),
            new TextRun({
              text: paper.abstract,
              font: font,
              size: ptToHalfPt(rules.abstractSize),
              bold: false,
              italics: false
            })
          ]
        })
      );
    } else {
      // Elsevier Style Abstract
      titleChildren.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { before: 240, after: 60 },
          children: [
            new TextRun({
              text: "Abstract",
              font: font,
              size: ptToHalfPt(rules.abstractSize + 2),
              bold: true
            })
          ]
        }),
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 240 },
          children: [
            new TextRun({
              text: paper.abstract,
              font: font,
              size: ptToHalfPt(rules.abstractSize),
              italics: true
            })
          ]
        })
      );
    }
  }

  // Keywords section
  if (paper.keywords) {
    if (isIEEE) {
      titleChildren.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 360 },
          indent: { left: ptToDxa(18), right: ptToDxa(18) },
          children: [
            new TextRun({
              text: "Keywords—",
              font: font,
              size: ptToHalfPt(rules.abstractSize),
              bold: true,
              italics: true
            }),
            new TextRun({
              text: paper.keywords,
              font: font,
              size: ptToHalfPt(rules.abstractSize),
              bold: false
            })
          ]
        })
      );
    } else {
      titleChildren.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { after: 240 },
          children: [
            new TextRun({
              text: "Keywords: ",
              font: font,
              size: ptToHalfPt(rules.fontSizeBase),
              bold: true
            }),
            new TextRun({
              text: paper.keywords,
              font: font,
              size: ptToHalfPt(rules.fontSizeBase)
            })
          ]
        })
      );
    }
  }

  // Main body children paragraphs
  const bodyChildren: any[] = [];

  // Map headings to specific styles
  const romanNumerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  
  paper.sections.forEach((sect, index) => {
    let formattedHeading = sect.heading;
    let headingAlign: any = AlignmentType.LEFT;
    let headingBold = true;
    let headingItalic = false;

    if (rules.headingStyle === 'uppercase') {
      const numeral = romanNumerals[index] || (index + 1).toString();
      formattedHeading = `${numeral}. ${sect.heading.toUpperCase()}`;
      if (isIEEE) {
        headingAlign = AlignmentType.CENTER;
      }
    } else if (rules.headingStyle === 'numbered') {
      formattedHeading = `${index + 1}. ${sect.heading}`;
    }

    // Main section heading Paragraph
    bodyChildren.push(
      new Paragraph({
        alignment: headingAlign,
        spacing: { before: 240, after: 120 },
        children: [
          new TextRun({
            text: formattedHeading,
            font: font,
            size: ptToHalfPt(rules.heading1Size),
            bold: headingBold,
            italics: headingItalic
          })
        ]
      })
    );

    // Split section content by double-newlines to create logical paragraphs
    const paragraphs = sect.content
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(Boolean);

    paragraphs.forEach((pText) => {
      // For IEEE, paragraph starts with indented first line, unless it's the very first paragraph of a section
      const isFirstParagraph = bodyChildren[bodyChildren.length - 1]?.text?.startsWith(formattedHeading);
      const indentation = isIEEE && !isFirstParagraph ? { firstLine: ptToDxa(18) } : undefined;

      bodyChildren.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120, line: Math.round(rules.lineSpacing * 240) }, // line spacing multiplier
          indent: indentation,
          children: [
            new TextRun({
              text: pText,
              font: font,
              size: ptToHalfPt(rules.fontSizeBase)
            })
          ]
        })
      );
    });
  });

  // REFERENCES SECTION
  if (paper.references && paper.references.length > 0) {
    // Spacer before references
    bodyChildren.push(
      new Paragraph({
        spacing: { before: 360, after: 120 },
        alignment: isIEEE ? AlignmentType.CENTER : AlignmentType.LEFT,
        children: [
          new TextRun({
            text: isIEEE ? "REFERENCES" : "References",
            font: font,
            size: ptToHalfPt(rules.heading1Size),
            bold: true
          })
        ]
      })
    );

    paper.references.forEach((ref, refIndex) => {
      let refText = "";
      if (rules.referencesStyle === 'numeric') {
        refText = `[${refIndex + 1}] ${ref}`;
      } else {
        refText = ref;
      }

      bodyChildren.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { after: 120, line: Math.round(rules.lineSpacing * 240) },
          indent: { start: ptToDxa(18), hanging: ptToDxa(18) }, // hanging indentation for references
          children: [
            new TextRun({
              text: refText,
              font: font,
              size: ptToHalfPt(rules.fontSizeBase - 1) // references are usually a bit smaller
            })
          ]
        })
      );
    });
  }

  // Create document sections
  const sections: any[] = [];

  // Section 1: Header / Title / Abstract (placed as single column width to span across)
  sections.push({
    properties: {
      type: SectionType.CONTINUOUS,
      page: {
        margin: {
          top: ptToDxa(rules.margins.top),
          bottom: ptToDxa(rules.margins.bottom),
          left: ptToDxa(rules.margins.left),
          right: ptToDxa(rules.margins.right)
        }
      }
    },
    children: titleChildren
  });

  // Section 2: Body sections
  sections.push({
    properties: {
      type: SectionType.CONTINUOUS,
      column: rules.columnCount > 1 ? {
        count: rules.columnCount,
        space: ptToDxa(18), // column space (e.g., 18pt = 0.25 inches)
      } : undefined,
      page: {
        margin: {
          top: ptToDxa(rules.margins.top),
          bottom: ptToDxa(rules.margins.bottom),
          left: ptToDxa(rules.margins.left),
          right: ptToDxa(rules.margins.right)
        }
      }
    },
    children: bodyChildren
  });

  const doc = new Document({
    sections: sections
  });

  return await Packer.toBuffer(doc);
}
