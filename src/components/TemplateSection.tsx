import React, { useRef, useState } from "react";
import { LayoutGrid, FileCode, Check, HelpCircle, Upload, Loader } from "lucide-react";
import { FormattingRules } from "../types.ts";

interface TemplateSectionProps {
  selectedType: 'ieee' | 'elsevier' | 'custom';
  setSelectedType: (type: 'ieee' | 'elsevier' | 'custom') => void;
  customRules: FormattingRules | null;
  setCustomRules: (rules: FormattingRules | null) => void;
  applyPreset: (type: 'ieee' | 'elsevier' | 'custom') => void;
}

export default function TemplateSection({
  selectedType,
  setSelectedType,
  customRules,
  setCustomRules,
  applyPreset,
}: TemplateSectionProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTemplateUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalysisError(null);
    setAnalyzing(true);
    setSelectedType("custom");

    try {
      // 1. Extract text from uploaded template
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const base64 = (event.target?.result as string).split(",")[1];
          const textRes = await fetch("/api/extract-text", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileBase64: base64 }),
          });
          const textData = await textRes.json();
          
          if (!textData.success) {
            throw new Error(textData.error || "Could not read template word structure.");
          }

          // 2. Analyze formatting guidelines with Gemini
          const geminiRes = await fetch("/api/analyze-template", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: textData.text }),
          });
          const geminiData = await geminiRes.json();

          if (geminiData.success) {
            setCustomRules({
              ...geminiData.rules,
            });
            applyPreset("custom");
          } else {
            throw new Error(geminiData.error || "Gemini could not digest formatting rules.");
          }
        } catch (err: any) {
          setAnalysisError(err.message || "Failed to parse template styles.");
          setCustomRules(null);
        } finally {
          setAnalyzing(false);
        }
      };
      
      const fileType = file.name.split(".").pop()?.toLowerCase();
      if (fileType === "docx") {
        reader.readAsDataURL(file);
      } else {
        throw new Error("Generic file support is limited to Microsoft Word (.docx) templates.");
      }
    } catch (err: any) {
      setAnalysisError(err.message);
      setAnalyzing(false);
    }
  };

  return (
    <div id="journal-template-container" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <h2 className="text-lg font-semibold text-slate-800 tracking-tight mb-1">
        2. Target Journal Layout
      </h2>
      <p className="text-xs text-slate-500 font-sans mb-4">
        Select a preset academic publisher style, or upload a custom .docx template file.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* IEEE Presets */}
        <button
          id="select-ieee-button"
          onClick={() => {
            setSelectedType("ieee");
            applyPreset("ieee");
          }}
          className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
            selectedType === "ieee"
              ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-600"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-2">
            <span className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <LayoutGrid className="w-5 h-5" />
            </span>
            {selectedType === "ieee" && (
              <span className="bg-indigo-600 text-white rounded-full p-0.5">
                <Check className="w-3 h-3" />
              </span>
            )}
          </div>
          <span className="text-sm font-semibold text-slate-800 font-sans">IEEE Template</span>
          <span className="text-[11px] text-slate-500 mt-1">
            Double Column, Times New Roman, Capital Heading Style, bracketed citations.
          </span>
        </button>

        {/* Elsevier Presets */}
        <button
          id="select-elsevier-button"
          onClick={() => {
            setSelectedType("elsevier");
            applyPreset("elsevier");
          }}
          className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
            selectedType === "elsevier"
              ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-600"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between w-full mb-2">
            <span className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <FileCode className="w-5 h-5" />
            </span>
            {selectedType === "elsevier" && (
              <span className="bg-indigo-600 text-white rounded-full p-0.5">
                <Check className="w-3 h-3" />
              </span>
            )}
          </div>
          <span className="text-sm font-semibold text-slate-800 font-sans">Elsevier Template</span>
          <span className="text-[11px] text-slate-500 mt-1">
            Single Column, Arial Font, Numbered Headings, Spaced Spans.
          </span>
        </button>

        {/* Custom Upload Template */}
        <div className="relative">
          <input
            id="template-file-input"
            type="file"
            ref={fileInputRef}
            onChange={handleTemplateUpload}
            accept=".docx"
            className="hidden"
          />
          <button
            id="select-custom-template-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={analyzing}
            className={`flex flex-col text-left p-4 rounded-xl border transition-all w-full h-full ${
              selectedType === "custom"
                ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-600"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <span className="p-2 bg-teal-50 rounded-lg text-teal-600">
                {analyzing ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
              </span>
              {selectedType === "custom" && !analyzing && (
                <span className="bg-teal-600 text-white rounded-full p-0.5">
                  <Check className="w-3 h-3" />
                </span>
              )}
            </div>
            <span className="text-sm font-semibold text-slate-800 font-sans">
              {customRules ? customRules.name : "Custom Template"}
            </span>
            <span className="text-[11px] text-slate-500 mt-1">
              {analyzing 
                ? "AI Analyzing formatting structures..." 
                : "Upload sample .docx. Our AI extracts layout properties automatically."}
            </span>
          </button>
        </div>
      </div>

      {analysisError && (
        <div id="template-error-banner" className="mt-3 text-xs bg-rose-50 text-rose-700 p-2.5 rounded-lg border border-rose-100 font-sans">
          {analysisError}
        </div>
      )}

      {selectedType === "custom" && customRules && (
        <div id="custom-template-extracted-badge" className="mt-4 bg-teal-50/50 border border-teal-100 rounded-xl p-3 text-xs flex flex-col gap-1 text-teal-800">
          <div className="font-semibold flex items-center gap-1.5 text-[13px] text-teal-900 mb-0.5">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            AI Extracted Template Rules
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[11px] mt-1 text-teal-700">
            <div>Font: <strong className="text-teal-900">{customRules.fontFamily}</strong></div>
            <div>Base Size: <strong className="text-teal-900">{customRules.fontSizeBase}pt</strong></div>
            <div>Columns: <strong className="text-teal-900">{customRules.columnCount}</strong></div>
            <div>Spacing: <strong className="text-teal-900">{customRules.lineSpacing}x</strong></div>
            <div>Heading Code: <strong className="text-teal-900 uppercase">{customRules.headingStyle}</strong></div>
            <div>Citations: <strong className="text-teal-900 uppercase">{customRules.referencesStyle}</strong></div>
          </div>
        </div>
      )}
    </div>
  );
}
