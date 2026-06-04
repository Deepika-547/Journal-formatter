import React from "react";
import { Sliders, Columns, Compass, Eye, Download, Info } from "lucide-react";
import { FormattingRules } from "../types.ts";

interface FormatConfiguratorProps {
  rules: FormattingRules;
  setRules: (rules: FormattingRules) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export default function FormatConfigurator({
  rules,
  setRules,
  onGenerate,
  isGenerating,
}: FormatConfiguratorProps) {
  
  const updateRuleField = (field: keyof FormattingRules, val: any) => {
    setRules({
      ...rules,
      [field]: val
    });
  };

  const updateMargin = (marginField: 'top' | 'bottom' | 'left' | 'right', val: number) => {
    setRules({
      ...rules,
      margins: {
        ...rules.margins,
        [marginField]: val
      }
    });
  };

  // Preset lists
  const fontFamilies = ["Times New Roman", "Arial", "Georgia", "Calibri", "Cambria"];
  const headingStyles = [
    { key: "uppercase", label: "Roman Numerals & Uppercase (IEEE)" },
    { key: "numbered", label: "Standard Numbers e.g. 1. Introduction (Elsevier)" },
    { key: "bold-only", label: "Bold Headers Only" }
  ];
  const citationStyles = [
    { key: "numeric", label: "Numeric Bracketed [1]" },
    { key: "author-year", label: "Author-Year Citation (Harvard)" }
  ];

  return (
    <div id="format-rules-parameters-container" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5 mb-2">
          <Sliders className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-slate-800 tracking-tight">
            4. Layout Styling Rules
          </h2>
        </div>
        <p className="text-xs text-slate-500 font-sans mb-5 leading-relaxed">
          AI generated properties derived from template files. You can fine-tune values manually representation below.
        </p>

        <div className="space-y-4">
          {/* Typography */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 font-mono">
              Font Family
            </label>
            <select
              id="rules-font-select"
              value={rules.fontFamily}
              onChange={(e) => updateRuleField("fontFamily", e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-200 rounded-lg text-slate-700 bg-slate-50/50 hover:bg-slate-100/50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {fontFamilies.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          {/* Layout Columns */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Document Columns
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="column-count-1-btn"
                type="button"
                onClick={() => updateRuleField("columnCount", 1)}
                className={`flex items-center justify-center gap-1.5 py-2 text-xs rounded-lg border font-medium cursor-pointer transition-all ${
                  rules.columnCount === 1
                    ? "border-indigo-600 bg-indigo-50/30 text-indigo-700 font-semibold"
                    : "border-slate-200 text-slate-600 bg-white hover:bg-slate-50"
                }`}
              >
                <Columns className="w-3.5 h-3.5" /> Single Column
              </button>
              <button
                id="column-count-2-btn"
                type="button"
                onClick={() => updateRuleField("columnCount", 2)}
                className={`flex items-center justify-center gap-1.5 py-2 text-xs rounded-lg border font-medium cursor-pointer transition-all ${
                  rules.columnCount === 2
                    ? "border-indigo-600 bg-indigo-50/30 text-indigo-700 font-semibold"
                    : "border-slate-200 text-slate-600 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex gap-0.5">
                  <div className="w-1.5 h-3 bg-current opacity-70" />
                  <div className="w-1.5 h-3 bg-current opacity-70" />
                </div>
                Double Column
              </button>
            </div>
          </div>

          {/* Base Font Size & Spacing */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 font-mono">
                Base Size (pt)
              </label>
              <input
                id="rules-font-size-input"
                type="number"
                min="8"
                max="14"
                step="0.5"
                value={rules.fontSizeBase}
                onChange={(e) => updateRuleField("fontSizeBase", parseFloat(e.target.value) || 10)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg text-slate-700 bg-slate-50/50"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 font-mono">
                Line Spacing
              </label>
              <input
                id="rules-line-spacing-input"
                type="number"
                min="0.8"
                max="2.5"
                step="0.05"
                value={rules.lineSpacing}
                onChange={(e) => updateRuleField("lineSpacing", parseFloat(e.target.value) || 1.15)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg text-slate-700 bg-slate-50/50"
              />
            </div>
          </div>

          {/* Margins */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 font-mono">
              Page Margins (pt)
            </label>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <label className="text-[9px] text-slate-400 uppercase font-mono block mb-0.5">Top</label>
                <input
                  id="rules-margin-top-input"
                  type="number"
                  value={rules.margins.top}
                  onChange={(e) => updateMargin("top", parseInt(e.target.value) || 72)}
                  className="w-full text-center text-xs p-1.5 border border-slate-200 rounded bg-slate-50/20 font-mono text-slate-700"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-400 uppercase font-mono block mb-0.5">Bottom</label>
                <input
                  id="rules-margin-bottom-input"
                  type="number"
                  value={rules.margins.bottom}
                  onChange={(e) => updateMargin("bottom", parseInt(e.target.value) || 72)}
                  className="w-full text-center text-xs p-1.5 border border-slate-200 rounded bg-slate-50/20 font-mono text-slate-700"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-400 uppercase font-mono block mb-0.5">Left</label>
                <input
                  id="rules-margin-left-input"
                  type="number"
                  value={rules.margins.left}
                  onChange={(e) => updateMargin("left", parseInt(e.target.value) || 72)}
                  className="w-full text-center text-xs p-1.5 border border-slate-200 rounded bg-slate-50/20 font-mono text-slate-700"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-400 uppercase font-mono block mb-0.5">Right</label>
                <input
                  id="rules-margin-right-input"
                  type="number"
                  value={rules.margins.right}
                  onChange={(e) => updateMargin("right", parseInt(e.target.value) || 72)}
                  className="w-full text-center text-xs p-1.5 border border-slate-200 rounded bg-slate-50/20 font-mono text-slate-700"
                />
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 font-sans leading-normal">
              72pt = 1.0 inch, 54pt = 0.75 inch, 45pt = 0.625 inch.
            </p>
          </div>

          <hr className="border-slate-100 my-1" />

          {/* Heading Style Options */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 font-mono">
              Heading Style Format
            </label>
            <select
              id="rules-heading-style-select"
              value={rules.headingStyle}
              onChange={(e) => updateRuleField("headingStyle", e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-200 rounded-lg text-slate-700 bg-slate-50/50 hover:bg-slate-100/50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {headingStyles.map(h => (
                <option key={h.key} value={h.key}>{h.label}</option>
              ))}
            </select>
          </div>

          {/* Reference Citation Key */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Bibliography Citations Style
            </label>
            <select
              id="rules-references-style-select"
              value={rules.referencesStyle}
              onChange={(e) => updateRuleField("referencesStyle", e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-200 rounded-lg text-slate-700 bg-slate-50/50 hover:bg-slate-100/50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {citationStyles.map(c => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-4 border-t border-slate-100">
        <button
          id="compile-and-download-btn"
          onClick={onGenerate}
          disabled={isGenerating}
          className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Compiling Document...
            </>
          ) : (
            <>
              <Download className="w-4.5 h-4.5" />
              Compile & Export formatted DOCX
            </>
          )}
        </button>
        <p className="text-[10px] text-center text-slate-400 mt-2.5 font-sans leading-normal">
          Generates standard compatible Office Open XML document (.docx) download link.
        </p>
      </div>
    </div>
  );
}
