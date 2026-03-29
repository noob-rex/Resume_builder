import { Loader2 } from 'lucide-react';

const steps = [
  'Parsing your resume...',
  'Analyzing job description...',
  'Matching skills & experience...',
  'Tailoring content with AI...',
  'Generating your new resume...',
];

export default function LoadingOverlay() {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl">
        <div className="flex flex-col items-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Tailoring Your Resume
          </h3>
          <p className="text-sm text-gray-500 text-center mb-4">
            Our AI is crafting a customized resume for this specific role
          </p>
          <div className="w-full space-y-2">
            {steps.map((step, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-xs text-gray-500 animate-pulse"
                style={{ animationDelay: `${i * 0.3}s` }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                {step}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
