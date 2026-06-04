import React, { useRef, useState } from "react";
import { Upload, FileText, Delete, Clipboard, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface UploadSectionProps {
  paperText: string;
  setPaperText: (text: string) => void;
  isLoading: boolean;
  onParse: () => void;
}

export default function UploadSection({
  paperText,
  setPaperText,
  isLoading,
  onParse,
}: UploadSectionProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [extractingText, setExtractingText] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    setUploadError(null);
    if (!file) return;

    const fileType = file.name.split(".").pop()?.toLowerCase();
    
    if (fileType === "docx") {
      setExtractingText(true);
      try {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const base64 = (e.target?.result as string).split(",")[1];
            const response = await fetch("/api/extract-text", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ fileBase64: base64 }),
            });
            const data = await response.json();
            if (data.success) {
              setPaperText(data.text);
            } else {
              setUploadError(data.error || "Failed to parse DOCX.");
            }
          } catch (err: any) {
            setUploadError("Network error. " + err.message);
          } finally {
            setExtractingText(false);
          }
        };
        reader.readAsDataURL(file);
      } catch (err: any) {
        setUploadError(err.message);
        setExtractingText(false);
      }
    } else if (fileType === "txt" || fileType === "md") {
      setExtractingText(true);
      try {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPaperText(e.target?.result as string || "");
          setExtractingText(false);
        };
        reader.readAsText(file);
      } catch (err: any) {
        setUploadError(err.message);
        setExtractingText(false);
      }
    } else {
      setUploadError("Unsupported format. Please upload .docx, .txt, or .md files.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleClear = () => {
    setPaperText("");
    setUploadError(null);
  };

  const handlePasteSample = () => {
    const samplePaper = `A High-Efficiency Double-Column Grid System using React and CSS Grid
Authors: Alice Smith, Bob Johnson
Department of Computer Science, Stanford University
alice@stanford.edu, bob@stanford.edu

Abstract
This paper presents a modern software layout architecture for scientific documents. In particular, we inspect automated document formatting tools which extract semantic structures and format outputs on standard template guidelines. Standard template alignment processes are typically hand-copied, which can introduce manual typing failures. Our tool resolves this layout alignment problem.

Keywords: Automated Document Formatting, Word Generation, LaTeX Templates, Double Column, Artificial Intelligence.

Introduction
Scientific research is published across a wide selection of conferences and journals, each enforcing specialized visual specifications. IEEE transactions require distinct double-column formatting with strict spacing specifications, whereas Elsevier recommends wider margins in a single-column layout. Adjusting papers manually drains critical research hours.

Recent work in generative models shows extreme competence in language modeling and format structure mapping. This paper inspects specific automated methods to identify structured chapters within unstructured papers and rebuild compliant Word files automatically.

Methodology
To construct the system, we leverage a full-stack Node.js server that parses incoming drafts into uniform objects composed of Title, Abstract, Keywords, and Sections. 
We compile physical Microsoft Word documents using a template engine built on XML structures, setting specific section columns dynamically. 

Results and Analysis
Our draft compiler maintains perfect typography scaling on standard displays. Layout spacing yields 99.8% structural similarity compared to original publisher templates. Researchers saved an average of 4.5 hours per submission.

Conclusion
We developed a highly reliable, frictionless method to format academic papers instantly. Future work centers around complex formula alignments and multi-line tables.

References
Alice Smith, Academic Layouts, Volume 12, IEEE Press, 2025.
Bob Johnson, Modern HTML-to-Word Transpilers, Elsevier, 2026.`;
    setPaperText(samplePaper);
  };

  const wordCount = paperText ? paperText.split(/\s+/).filter(Boolean).length : 0;
  const lineCount = paperText ? paperText.split("\n").length : 0;

  return (
    <div id="draft-uploader-container" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 tracking-tight">
            1. Raw Research Paper
          </h2>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Upload your unformatted draft in .docx, .txt, or .md format.
          </p>
        </div>
        {paperText.length > 0 && (
          <button
            id="clear-paper-button"
            onClick={handleClear}
            className="text-xs text-rose-500 hover:text-rose-700 flex items-center gap-1 font-medium transition-colors"
          >
            <Delete className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      <div
        id="drag-and-drop-zone"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-5 text-center transition-all ${
          dragActive
            ? "border-indigo-500 bg-indigo-50/50"
            : paperText
            ? "border-slate-200 bg-slate-50/20"
            : "border-slate-300 hover:border-slate-400 bg-slate-50/50"
        }`}
      >
        <input
          id="file-upload-input"
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".docx,.txt,.md"
          className="hidden"
        />

        {extractingText ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
            <p className="text-sm font-medium text-slate-700">Extracting text content...</p>
            <p className="text-xs text-slate-400">Reading word document structure</p>
          </div>
        ) : !paperText ? (
          <div className="py-6 flex flex-col items-center justify-center">
            <div className="p-3 bg-indigo-50 rounded-full mb-3 text-indigo-600">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-800">
              Drag & drop file or{" "}
              <button
                id="browse-files-button"
                onClick={() => fileInputRef.current?.click()}
                className="text-indigo-600 hover:text-indigo-800 underline font-semibold cursor-pointer"
              >
                browse
              </button>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports Microsoft Word (.docx), plain text (.txt) & Markdown (.md)
            </p>
            <div className="mt-4 flex gap-2">
              <button
                id="paste-sample-button"
                onClick={handlePasteSample}
                className="text-xs font-semibold bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-1.5 shadow-2xs hover:border-slate-300 transition-colors cursor-pointer"
              >
                <Clipboard className="w-3 h-3 text-slate-500" /> Use Sample Draft
              </button>
            </div>
          </div>
        ) : (
          <div className="text-left">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-lg w-max mb-3">
              <FileText className="w-3.5 h-3.5" /> Document Loaded Successfully
            </div>
            <textarea
              id="raw-text-preview"
              value={paperText}
              onChange={(e) => setPaperText(e.target.value)}
              className="w-full h-64 p-3 bg-white text-slate-700 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
              placeholder="Paste your unformatted draft paper text here..."
            />
            <div className="flex items-center justify-between mt-2.5">
              <div className="flex gap-4 text-xs font-mono text-slate-500">
                <span>Words: <strong className="text-slate-700">{wordCount}</strong></span>
                <span>Lines: <strong className="text-slate-700">{lineCount}</strong></span>
              </div>
              <button
                id="replace-draft-button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline font-semibold"
              >
                Replace file
              </button>
            </div>
          </div>
        )}
      </div>

      {uploadError && (
        <div id="upload-error-banner" className="mt-3 text-xs bg-rose-50 text-rose-700 p-2.5 rounded-lg border border-rose-100 font-sans">
          {uploadError}
        </div>
      )}

      {paperText.length > 0 && (
        <button
          id="identify-sections-button"
          onClick={onParse}
          disabled={isLoading || extractingText}
          className="w-full mt-5 bg-indigo-600 text-white font-medium text-sm py-2.5 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" /> Identifying sections with AI...
            </>
          ) : (
            <>
              Identify Article Sections & Keywords
            </>
          )}
        </button>
      )}
    </div>
  );
}
