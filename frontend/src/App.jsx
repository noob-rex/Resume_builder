import { useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Sparkles, Download, RotateCcw, Zap, FileCode } from 'lucide-react';

import FileUpload from './components/FileUpload';
import JobDescriptionInput from './components/JobDescriptionInput';
import ResumePreview from './components/ResumePreview';
import LoadingOverlay from './components/LoadingOverlay';
import { tailorResume, getDownloadUrl, getTexDownloadUrl } from './api';

export default function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [useN8n, setUseN8n] = useState(false);

  const handleSubmit = async () => {
    if (!file) {
      toast.error('Please upload your resume first.');
      return;
    }
    if (!jobDescription.trim()) {
      toast.error('Please paste the job description.');
      return;
    }

    setLoading(true);
    try {
      const data = await tailorResume(file, jobDescription, useN8n);
      setResult(data);
      toast.success('Resume tailored successfully!');
    } catch (err) {
      const message =
        err.response?.data?.detail || 'Something went wrong. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setJobDescription('');
    setResult(null);
  };

  const handleDownload = () => {
    if (!result?.job_id) return;
    const url = getDownloadUrl(result.job_id);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tailored_resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadTex = () => {
    if (!result?.job_id) return;
    const url = getTexDownloadUrl(result.job_id);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tailored_resume.tex';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Toaster position="top-right" />
      {loading && <LoadingOverlay />}

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Resume Tailor AI</h1>
              <p className="text-xs text-gray-500">Powered by AI &amp; n8n</p>
            </div>
          </div>
          {result && (
            <div className="flex gap-2">
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" />
                PDF
              </button>
              <button
                onClick={handleDownloadTex}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <FileCode className="w-4 h-4" />
                Overleaf (.tex)
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-200 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                New
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {!result ? (
          /* Input Mode */
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Tailor Your Resume in Seconds
              </h2>
              <p className="text-gray-600">
                Upload your resume and paste the job description. Our AI will customize
                your resume to perfectly match the role.
              </p>
            </div>

            {/* Upload */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Your Resume
              </label>
              <FileUpload
                file={file}
                onFileSelect={setFile}
                onRemove={() => setFile(null)}
              />
            </div>

            {/* Job Description */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <JobDescriptionInput
                value={jobDescription}
                onChange={setJobDescription}
              />
            </div>

            {/* n8n Toggle */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Use n8n Workflow</p>
                  <p className="text-xs text-gray-500">
                    Route through n8n for extended processing (requires n8n running)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setUseN8n(!useN8n)}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  useN8n ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    useN8n ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={!file || !jobDescription.trim()}
              className="w-full py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-2 text-sm"
            >
              <Sparkles className="w-4 h-4" />
              Tailor My Resume
            </button>
          </div>
        ) : (
          /* Result Mode */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Your Tailored Resume
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Review the AI-tailored version below, then download as PDF.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ResumePreview data={result.tailored_data} />
              </div>
              <div className="space-y-4">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sticky top-24">
                  <h3 className="font-semibold text-gray-900 mb-3">Quick Actions</h3>
                  <div className="space-y-2">
                    <button
                      onClick={handleDownload}
                      className="w-full py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download PDF
                    </button>
                    <button
                      onClick={handleDownloadTex}
                      className="w-full py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <FileCode className="w-4 h-4" />
                      Download for Overleaf (.tex)
                    </button>
                    <button
                      onClick={handleReset}
                      className="w-full py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Tailor Another Resume
                    </button>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                      Tips
                    </h4>
                    <ul className="space-y-1.5 text-xs text-gray-500">
                      <li>• Review all content for accuracy</li>
                      <li>• AI doesn't fabricate — only rephrases</li>
                      <li>• Download & fine-tune if needed</li>
                      <li>• Try different JD for different roles</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12 py-6 text-center text-xs text-gray-400">
        Resume Tailor AI — Built with FastAPI, React &amp; n8n
      </footer>
    </div>
  );
}
