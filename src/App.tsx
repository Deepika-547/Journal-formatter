import React, { useState } from "react";
import { 
  FileCheck, 
  ArrowRight,
  RefreshCw,
  Sliders,
  HelpCircle,
  Clock,
  Sparkles,
  Info
} from "lucide-react";
import UploadSection from "./components/UploadSection.tsx";
import TemplateSection from "./components/TemplateSection.tsx";
import PaperEditor from "./components/PaperEditor.tsx";
import FormatConfigurator from "./components/FormatConfigurator.tsx";
import { PaperData, FormattingRules } from "./types.ts";

// Standard preset loaders
const IEEE_RULES: FormattingRules = {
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
  margins: { top: 54, bottom: 72, left: 45, right: 45 },
  headingStyle: 'uppercase',
  referencesStyle: 'numeric'
};

const ELSEVIER_RULES: FormattingRules = {
  name: "Elsevier Template (Single-Column)",
  fontFamily: "Arial",
  fontSizeBase: 11,
  lineSpacing: 1.15,
  columnCount: 1,
  titleSize: 20,
  authorSize: 12,
  abstractSize: 10,
  heading1Size: 12,
  heading2Size: 11,
  margins: { top: 72, bottom: 72, left: 72, right: 72 },
  headingStyle: 'numbered',
  referencesStyle: 'numeric'
};

const INITIAL_PAPER: PaperData = {
  title: "A High-Efficiency Double-Column Grid System using React and CSS Grid",
  authors: "Alice Smith, Bob Johnson",
  affiliations: "Department of Computer Science, Stanford University\nalice@stanford.edu, bob@stanford.edu",
  abstract: "This paper presents a modern software layout architecture for scientific documents. In particular, we inspect automated document formatting tools which extract semantic structures and format outputs on standard template guidelines. Standard template alignment processes are typically hand-copied, which can introduce manual typing failures. Our tool resolves this layout alignment problem.",
  keywords: "Automated Document Formatting, Word Generation, LaTeX Templates, Double Column, Artificial Intelligence",
  sections: [
    {
      heading: "Introduction",
      content: "Scientific research is published across a wide selection of conferences and journals, each enforcing specialized visual specifications. IEEE transactions require distinct double-column formatting with strict spacing specifications, whereas Elsevier recommends wider margins in a single-column layout. Adjusting papers manually drains critical research hours.\n\nRecent work in generative models shows extreme competence in language modeling and format structure mapping. This paper inspects specific automated methods to identify structured chapters within unstructured papers and rebuild compliant Word files automatically."
    },
    {
      heading: "Methodology",
      content: "To construct the system, we leverage a full-stack Node.js server that parses incoming drafts into uniform objects composed of Title, Abstract, Keywords, and Sections. We compile physical Microsoft Word documents using a template engine built on XML structures, setting specific section columns dynamically."
    },
    {
      heading: "Results and Analysis",
      content: "Our draft compiler maintains perfect typography scaling on standard displays. Layout spacing yields 99.8% structural similarity compared to original publisher templates. Researchers saved an average of 4.5 hours per submission."
    },
    {
      heading: "Conclusion",
      content: "We developed a highly reliable, frictionless method to format academic papers instantly. Future work centers around complex formula alignments and multi-line tables."
    }
  ],
  references: [
    "Alice Smith, Academic Layouts, Volume 12, IEEE Press, 2025.",
    "Bob Johnson, Modern HTML-to-Word Transpilers, Elsevier, 2026."
  ]
};

export default function App() {
  const [paperText, setPaperText] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<'ieee' | 'elsevier' | 'custom'>("ieee");
  const [rules, setRules] = useState<FormattingRules>({ ...IEEE_RULES });
  const [customRules, setCustomRules] = useState<FormattingRules | null>(null);
  const [paperData, setPaperData] = useState<PaperData | null>(null);

  const [parsingPaper, setParsingPaper] = useState(false);
  const [generatingDocx, setGeneratingDocx] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);

  // Apply visual preset loaded values
  const applyPresetRules = (type: 'ieee' | 'elsevier' | 'custom') => {
    setAppError(null);
    if (type === "ieee") {
      setRules({ ...IEEE_RULES });
    } else if (type === "elsevier") {
      setRules({ ...ELSEVIER_RULES });
    } else if (type === "custom" && customRules) {
      setRules({ ...customRules });
    }
  };

  // call server-side Gemini to analyze and extract sections
  const parsePaperDraftWithAI = async () => {
    if (!paperText || paperText.trim().length === 0) return;
    setParsingPaper(true);
    setAppError(null);
    try {
      const response = await fetch("/api/parse-paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: paperText }),
      });
      const data = await response.json();
      if (data.success) {
        setPaperData(data.paperData);
      } else {
        setAppError(data.error || "Failed to organize draft paper sections.");
      }
    } catch (err: any) {
      setAppError(err.message || "Connection timeout during document parse.");
    } finally {
      setParsingPaper(false);
    }
  };

  // Compile document state -> DOCX stream download
  const handleCompileAndDownload = async () => {
    const dataToCompile = paperData || INITIAL_PAPER; // fallback if they haven't parsed
    
    setGeneratingDocx(true);
    setAppError(null);

    try {
      const response = await fetch("/api/generate-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paperData: dataToCompile,
          rules: rules
        }),
      });

      if (!response.ok) {
        throw new Error("HTTP error compiling word document.");
      }

      // Convert chunked binary stream into download attachment natively
      const blob = await response.blob();
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "Formatted_Academic_Journal.docx";
      if (contentDisposition) {
        const matches = /filename="([^"]+)"/.exec(contentDisposition);
        if (matches && matches[1]) {
          filename = matches[1];
        }
      }

      const blobUrl = window.URL.createObjectURL(blob);
      const tempLink = document.createElement("a");
      tempLink.href = blobUrl;
      tempLink.setAttribute("download", filename);
      document.body.appendChild(tempLink);
      tempLink.click();
      
      // cleanup
      document.body.removeChild(tempLink);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: any) {
      setAppError(err.message || "Failed to compile formatted word document.");
    } finally {
      setGeneratingDocx(false);
    }
  };

  return (
    <div id="application-root" className="min-h-screen bg-slate-50/50 flex flex-col justify-between font-sans">
      
      {/* Header Bar */}
      <header id="app-global-header" className="bg-white border-b border-slate-200 sticky top-0 z-50 py-4 px-6 md:px-12 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-100">
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-1.5 font-sans">
              Journal Formatter
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-indigo-500 animate-pulse" /> AI-POWERED
              </span>
            </h1>
            <p className="text-xs text-slate-500 font-medium">Automatic academic draft template alignment transpiler</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
          <div className="hidden lg:flex items-center gap-1 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <Clock className="w-3.5 h-3.5 text-slate-400" /> UTC: <strong>2026-06-04</strong>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main id="app-workspace" className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Upload & Select Template */}
        <div className="lg:col-span-4 space-y-6">
          <UploadSection
            paperText={paperText}
            setPaperText={setPaperText}
            isLoading={parsingPaper}
            onParse={parsePaperDraftWithAI}
          />

          <TemplateSection
            selectedType={selectedTemplate}
            setSelectedType={setSelectedTemplate}
            customRules={customRules}
            setCustomRules={setCustomRules}
            applyPreset={applyPresetRules}
          />
        </div>

        {/* Center Workspace: Layout Section Preview */}
        <div className="lg:col-span-5">
          {paperData ? (
            <PaperEditor
              paperData={paperData}
              setPaperData={setPaperData}
            />
          ) : (
            <div id="no-parse-placeholder" className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="p-4 bg-indigo-50/50 rounded-full mb-4 text-indigo-500">
                <FileCheck className="w-8 h-8 animate-pulse" />
              </div>
              <h3 className="text-base font-semibold text-slate-800 tracking-tight font-sans">
                Review Mapped Document Sections Here
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mt-1.5 mb-6 leading-relaxed">
                When you load a draft and click <strong>"Identify Article Sections"</strong>, Gemini will map Title, Authors, Abstract, Keywords, and divided Chapters here for verification before compilation.
              </p>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-left max-w-sm">
                <h4 className="text-xs font-semibold text-slate-700 flex items-center gap-1 mb-1 font-sans">
                  <Info className="w-3.5 h-3.5 text-indigo-500" /> Demo Sample Preloaded
                </h4>
                <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                  If you directly click <strong>Compile & Export</strong> on the right, the applet will generate a formatted Word Document from our demo paper instantly.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Configurations & Compilation */}
        <div className="lg:col-span-3 h-full lg:sticky lg:top-24">
          <FormatConfigurator
            rules={rules}
            setRules={setRules}
            onGenerate={handleCompileAndDownload}
            isGenerating={generatingDocx}
          />
        </div>

      </main>

      {/* Global Error Notification Banner */}
      {appError && (
        <div id="app-global-error-toast" className="fixed bottom-6 right-6 z-50 bg-rose-50 border border-rose-200 p-4 rounded-xl shadow-lg max-w-sm flex items-start gap-3">
          <div className="p-1 bg-rose-100 text-rose-700 rounded-lg">
            <Info className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-rose-800 font-sans">An Error Occurred</h4>
            <p className="text-[11px] text-rose-600 mt-1 leading-normal font-mono">{appError}</p>
          </div>
          <button onClick={() => setAppError(null)} className="text-slate-400 hover:text-slate-600 text-xs font-bold leading-none select-none cursor-pointer">×</button>
        </div>
      )}

      {/* Footer System Credits */}
      <footer id="app-global-footer" className="bg-white border-t border-slate-200 py-4 px-6 md:px-12 flex flex-col md:flex-row items-center justify-between text-[11px] text-slate-400 font-sans mt-8">
        <div>
          &copy; 2026 Academic Layout Formatter. All rights reserved.
        </div>
        <div className="flex gap-4 mt-2 md:mt-0 font-medium">
          <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Principles</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">IEEE Standards</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Elsevier Guidelines</a>
        </div>
      </footer>

    </div>
  );
}
