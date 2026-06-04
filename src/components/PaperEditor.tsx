import React, { useState } from "react";
import { 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Trash2, 
  AlignLeft, 
  Info,
  Users,
  Key,
  BookOpen,
  FolderOpen
} from "lucide-react";
import { PaperData, Section } from "../types.ts";

interface PaperEditorProps {
  paperData: PaperData;
  setPaperData: (data: PaperData) => void;
}

export default function PaperEditor({ paperData, setPaperData }: PaperEditorProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    meta: true,
    abstract: true,
    body: true,
    refs: false
  });

  const toggleSection = (key: string) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const updateField = (field: keyof PaperData, value: any) => {
    setPaperData({
      ...paperData,
      [field]: value
    });
  };

  const updateSectionHeading = (index: number, val: string) => {
    const updatedSections = [...paperData.sections];
    updatedSections[index].heading = val;
    updateField("sections", updatedSections);
  };

  const updateSectionContent = (index: number, val: string) => {
    const updatedSections = [...paperData.sections];
    updatedSections[index].content = val;
    updateField("sections", updatedSections);
  };

  const deleteSection = (index: number) => {
    const updatedSections = paperData.sections.filter((_, i) => i !== index);
    updateField("sections", updatedSections);
  };

  const addSection = () => {
    const updatedSections = [
      ...paperData.sections,
      { heading: "New Section", content: "Write section content here..." }
    ];
    updateField("sections", updatedSections);
  };

  const updateReference = (index: number, val: string) => {
    const updatedRefs = [...paperData.references];
    updatedRefs[index] = val;
    updateField("references", updatedRefs);
  };

  const addReference = () => {
    updateField("references", [...paperData.references, "New Bibliographic Entry Details..."]);
  };

  const deleteReference = (index: number) => {
    const updatedRefs = paperData.references.filter((_, i) => i !== index);
    updateField("references", updatedRefs);
  };

  return (
    <div id="paper-sections-editor-container" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 tracking-tight">
            3. Layout-Mapped Article Sections
          </h2>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Review of automatic AI section mapping. Verify and optimize prior to Word document design.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Paper Title, Authors, Affiliation */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            id="toggle-meta-button"
            onClick={() => toggleSection("meta")}
            className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/70 border-b border-slate-200 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4.5 h-4.5 text-indigo-600" />
              <span className="text-sm font-semibold text-slate-800 font-sans">Title & Contributors Metadata</span>
            </div>
            {openSections.meta ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
          </button>
          
          {openSections.meta && (
            <div className="p-4 space-y-4 bg-white">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Article Title
                </label>
                <input
                  id="metadata-title-input"
                  type="text"
                  value={paperData.title || ""}
                  onChange={(e) => updateField("title", e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="The main title of the paper..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Authors List
                  </label>
                  <input
                    id="metadata-authors-input"
                    type="text"
                    value={paperData.authors || ""}
                    onChange={(e) => updateField("authors", e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="e.g., Jane Done, John Doe"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Affiliations / Institutional Details
                  </label>
                  <input
                    id="metadata-affiliation-input"
                    type="text"
                    value={paperData.affiliations || ""}
                    onChange={(e) => updateField("affiliations", e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="e.g., Stanford University, Laboratory of Systems Science"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Abstract & Keywords */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            id="toggle-abstract-button"
            onClick={() => toggleSection("abstract")}
            className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/70 border-b border-slate-200 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Key className="w-4.5 h-4.5 text-indigo-600" />
              <span className="text-sm font-semibold text-slate-800 font-sans">Abstract & Keywords</span>
            </div>
            {openSections.abstract ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
          </button>

          {openSections.abstract && (
            <div className="p-4 space-y-4 bg-white">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Abstract Narrative
                </label>
                <textarea
                  id="metadata-abstract-input"
                  value={paperData.abstract || ""}
                  onChange={(e) => updateField("abstract", e.target.value)}
                  className="w-full h-28 p-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none font-sans"
                  placeholder="Summative abstract of your findings..."
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Article Keywords List (comma-separated)
                </label>
                <input
                  id="metadata-keywords-input"
                  type="text"
                  value={paperData.keywords || ""}
                  onChange={(e) => updateField("keywords", e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="e.g. Layout Engineering, Modern CSS, Academic Formatter"
                />
              </div>
            </div>
          )}
        </div>

        {/* Content Sections */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            id="toggle-body-button"
            onClick={() => toggleSection("body")}
            className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/70 border-b border-slate-200 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <FolderOpen className="w-4.5 h-4.5 text-indigo-600" />
              <span className="text-sm font-semibold text-slate-800 font-sans">Main Chapters Body ({paperData.sections.length})</span>
            </div>
            {openSections.body ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
          </button>

          {openSections.body && (
            <div className="p-4 space-y-4 bg-white">
              {paperData.sections.length === 0 ? (
                <p className="text-xs text-slate-400">No body sections parsed yet. Enter draft paper on Section 1.</p>
              ) : (
                <div className="space-y-4">
                  {paperData.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="border border-slate-100 rounded-xl p-3.5 bg-slate-50/50 flex flex-col gap-3 relative">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 w-full">
                          <span className="text-xs font-mono font-semibold text-slate-400">#{sIdx+1}</span>
                          <input
                            id={`section-heading-input-${sIdx}`}
                            type="text"
                            value={sec.heading}
                            onChange={(e) => updateSectionHeading(sIdx, e.target.value)}
                            className="bg-transparent border-b border-dashed border-slate-300 focus:border-indigo-500 focus:outline-none text-sm font-semibold text-slate-800 py-0.5 w-full font-sans"
                            placeholder="Section Heading"
                          />
                        </div>
                        <button
                          id={`delete-section-button-${sIdx}`}
                          type="button"
                          onClick={() => deleteSection(sIdx)}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <textarea
                        id={`section-content-input-${sIdx}`}
                        value={sec.content}
                        onChange={(e) => updateSectionContent(sIdx, e.target.value)}
                        className="w-full h-32 p-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none leading-relaxed"
                        placeholder="Content of chapter..."
                      />
                    </div>
                  ))}
                </div>
              )}

              <button
                id="add-section-button"
                type="button"
                onClick={addSection}
                className="w-full py-2 border border-dashed border-indigo-200 hover:border-indigo-400 text-xs font-semibold text-indigo-600 hover:bg-indigo-50/30 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Chapter / Section
              </button>
            </div>
          )}
        </div>

        {/* References Section */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            id="toggle-refs-button"
            onClick={() => toggleSection("refs")}
            className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/70 border-b border-slate-200 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-4.5 h-4.5 text-indigo-600" />
              <span className="text-sm font-semibold text-slate-800 font-sans">Bibliographic References ({paperData.references.length})</span>
            </div>
            {openSections.refs ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
          </button>

          {openSections.refs && (
            <div className="p-4 space-y-3 bg-white">
              {paperData.references.length === 0 ? (
                <p className="text-xs text-slate-400">No references detected yet. Click parse above, or insert below.</p>
              ) : (
                <div className="space-y-2.5">
                  {paperData.references.map((reg, rIdx) => (
                    <div key={rIdx} className="flex gap-2 items-center bg-slate-50/50 p-2 border border-slate-100 rounded-lg">
                      <span className="text-[11px] font-mono text-slate-400 w-6 text-center">[{rIdx+1}]</span>
                      <input
                        id={`reference-item-input-${rIdx}`}
                        type="text"
                        value={reg}
                        onChange={(e) => updateReference(rIdx, e.target.value)}
                        className="w-full text-xs text-slate-700 bg-transparent border-none focus:outline-none font-sans"
                        placeholder="Reference string..."
                      />
                      <button
                        id={`delete-reference-button-${rIdx}`}
                        onClick={() => deleteReference(rIdx)}
                        className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-1 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                id="add-reference-button"
                type="button"
                onClick={addReference}
                className="w-full py-2 border border-dashed border-indigo-200 hover:border-indigo-400 text-xs font-semibold text-indigo-600 hover:bg-indigo-50/30 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Bibliographic Reference
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
