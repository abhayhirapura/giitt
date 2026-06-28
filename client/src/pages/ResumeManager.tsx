import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { FileText, Upload, Sparkles, Clock, AlertCircle } from 'lucide-react';

interface ResumeVersion {
  version: number;
  fileName: string;
  fileUrl: string;
  atsScore?: number;
  suggestions: string[];
  createdAt: string;
}

export const ResumeManager: React.FC = () => {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchResumes = async () => {
    try {
      const response = await api.get('/resumes');
      setVersions(response.data.data?.versions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || uploading) return;
    setUploading(true);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFile(null);
      await fetchResumes();
      alert('Resume uploaded and audited successfully!');
    } catch (err) {
      alert('Error uploading resume.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <ShellLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-44 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </ShellLayout>
    );
  }

  const latest = versions[versions.length - 1];

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold">ATS Resume Manager</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Upload your resume PDF to test formatting compliance and keyword matching.
          </p>
        </div>

        {/* Upload Portal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-2xl md:col-span-2 flex flex-col justify-center">
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-8 text-center flex flex-col items-center justify-center">
                <Upload size={32} className="text-slate-400 mb-3" />
                <span className="text-sm font-semibold mb-1">Upload PDF Draft</span>
                <span className="text-xs text-slate-400 mb-4">Supported format: PDF up to 5MB</span>
                <input 
                  type="file" 
                  onChange={e => setFile(e.target.files?.[0] || null)} 
                  className="text-xs max-w-full" 
                  accept="application/pdf"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={uploading || !file}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition shadow disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Sparkles size={16} />
                {uploading ? 'Analyzing Resume...' : 'Analyze Draft'}
              </button>
            </form>
          </div>

          {/* ATS score gauge */}
          <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center text-center">
            <h3 className="font-bold text-sm text-slate-500 mb-4">ATS Fit Rate</h3>
            <div className="h-28 w-28 bg-slate-100 dark:bg-slate-900 border-4 border-blue-500 rounded-full flex items-center justify-center font-extrabold text-2xl mb-4">
              {latest?.atsScore ? `${latest.atsScore}%` : '0%'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Based on keyword density, formatting elements, and dynamic skills tags found in your profile.
            </p>
          </div>
        </div>

        {/* Suggestions & History */}
        {latest && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-4 text-amber-500">
                <AlertCircle size={20} />
                <h3 className="font-bold">ATS Audit Details</h3>
              </div>
              <ul className="space-y-3">
                {latest.suggestions.map((s, idx) => (
                  <li key={idx} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2.5">
                    <span className="h-1.5 w-1.5 bg-blue-500 rounded-full mt-1.5 shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <Clock size={20} className="text-slate-500" />
                <h3 className="font-bold">Version History</h3>
              </div>
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {versions.slice().reverse().map(v => (
                  <div key={v.version} className="flex justify-between items-center text-sm py-2 border-b border-slate-200 dark:border-slate-800 last:border-0">
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-blue-500" />
                      <span>Version {v.version}</span>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-500/10 px-2 py-0.5 rounded">
                      {v.atsScore}% Score
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ShellLayout>
  );
};

export default ResumeManager;
