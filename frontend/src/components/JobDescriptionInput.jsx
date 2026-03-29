export default function JobDescriptionInput({ value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        Job Description
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the job description here... Include the role title, requirements, responsibilities, and preferred qualifications."
        rows={8}
        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y transition-shadow placeholder:text-gray-400"
      />
      <p className="text-xs text-gray-500 mt-1">
        {value.length} characters
      </p>
    </div>
  );
}
