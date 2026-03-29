import {
  Briefcase,
  GraduationCap,
  Award,
  Wrench,
  FolderOpen,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Trophy,
} from 'lucide-react';

export default function ResumePreview({ data }) {
  if (!data) return null;

  // Detect if skills is an object (categorized) or array (flat)
  const isSkillsCategorized = data.skills && typeof data.skills === 'object' && !Array.isArray(data.skills);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-5">
        <h2 className="text-2xl font-bold">{data.name}</h2>
        {data.title && <p className="text-blue-200 text-sm mt-0.5">{data.title}</p>}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-blue-100 text-sm">
          {data.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" /> {data.email}
            </span>
          )}
          {data.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" /> {data.phone}
            </span>
          )}
          {data.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {data.location}
            </span>
          )}
          {data.linkedin && (
            <span className="flex items-center gap-1">
              <Linkedin className="w-3.5 h-3.5" /> {data.linkedin}
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Summary */}
        {data.summary && (
          <div>
            <p className="text-sm text-gray-700 leading-relaxed">{data.summary}</p>
          </div>
        )}

        {/* Experience */}
        {data.experience?.length > 0 && (
          <Section icon={Briefcase} title="Experience">
            {data.experience.map((exp, i) => (
              <div key={i} className="mb-4 last:mb-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm">{exp.title}</h4>
                    <p className="text-sm text-gray-600">
                      {exp.company}
                      {exp.location ? ` — ${exp.location}` : ''}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                    {exp.dates}
                  </span>
                </div>
                {exp.bullets?.length > 0 && (
                  <ul className="mt-1.5 space-y-1">
                    {exp.bullets.map((b, j) => (
                      <li key={j} className="text-sm text-gray-600 flex gap-2">
                        <span className="text-blue-500 mt-1.5 flex-shrink-0">•</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </Section>
        )}

        {/* Education */}
        {data.education?.length > 0 && (
          <Section icon={GraduationCap} title="Education">
            {data.education.map((edu, i) => (
              <div key={i} className="mb-2 last:mb-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm">{edu.degree}</h4>
                    <p className="text-sm text-gray-600">{edu.institution}</p>
                    {edu.details && (
                      <p className="text-xs text-gray-500">{edu.details}</p>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                    {edu.dates}
                  </span>
                </div>
              </div>
            ))}
          </Section>
        )}

        {/* Skills */}
        {data.skills && (
          <Section icon={Wrench} title="Skills">
            {isSkillsCategorized ? (
              <div className="space-y-1.5">
                {Object.entries(data.skills).map(([category, skillList], i) => (
                  <div key={i} className="text-sm">
                    <span className="font-semibold text-gray-800">{category}:</span>{' '}
                    <span className="text-gray-600">{skillList.join(', ')}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {data.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </Section>
        )}

        {/* Projects */}
        {data.projects?.length > 0 && (
          <Section icon={FolderOpen} title="Projects">
            {data.projects.map((proj, i) => (
              <div key={i} className="mb-3 last:mb-0">
                <h4 className="font-semibold text-gray-900 text-sm">{proj.name}</h4>
                {proj.bullets?.length > 0 ? (
                  <ul className="mt-1 space-y-1">
                    {proj.bullets.map((b, j) => (
                      <li key={j} className="text-sm text-gray-600 flex gap-2">
                        <span className="text-blue-500 mt-1 flex-shrink-0">•</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                ) : proj.description ? (
                  <p className="text-sm text-gray-600">{proj.description}</p>
                ) : null}
              </div>
            ))}
          </Section>
        )}

        {/* Achievements */}
        {data.achievements?.length > 0 && (
          <Section icon={Trophy} title="Achievements">
            <ul className="space-y-1">
              {data.achievements.map((ach, i) => (
                <li key={i} className="text-sm text-gray-600 flex gap-2">
                  <span className="text-blue-500">•</span> {ach}
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3 pb-1.5 border-b border-gray-200">
        <Icon className="w-4 h-4 text-blue-600" />
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}
