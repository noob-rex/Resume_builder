import os
import uuid
from jinja2 import Template
from weasyprint import HTML

from app.config import settings

# ─── ATS-Friendly HTML template (mirrors the LaTeX Overleaf layout) ───
RESUME_HTML_TEMPLATE = """
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page { size: A4; margin: 1.8cm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Times New Roman', 'DejaVu Serif', Georgia, serif;
    font-size: 10pt;
    color: #000000;
    line-height: 1.4;
  }
  .header { text-align: center; margin-bottom: 10px; }
  .header h1 { font-size: 20pt; font-weight: bold; margin-bottom: 2px; }
  .header .title { font-size: 10pt; margin-bottom: 4px; }
  .header .contact { font-size: 9.5pt; }
  .header .contact a { color: #000; text-decoration: none; }
  .section { margin-bottom: 8px; }
  .section-title {
    font-size: 11pt;
    font-weight: bold;
    border-bottom: 1px solid #000;
    padding-bottom: 2px;
    margin-bottom: 6px;
    margin-top: 4px;
  }
  .summary { font-size: 10pt; margin-bottom: 8px; }
  .skills-row { margin-bottom: 2px; font-size: 10pt; }
  .skills-row strong { font-weight: bold; }
  .exp-item { margin-bottom: 8px; }
  .exp-header { display: flex; justify-content: space-between; align-items: baseline; }
  .exp-left { font-weight: bold; font-size: 10pt; }
  .exp-right { font-size: 10pt; text-align: right; white-space: nowrap; }
  .exp-company { font-size: 10pt; }
  ul { padding-left: 18px; margin-top: 2px; margin-bottom: 2px; }
  li { margin-bottom: 1px; font-size: 10pt; }
  .edu-row { display: flex; justify-content: space-between; align-items: baseline; }
  .project-item { margin-bottom: 6px; }
  .project-name { font-weight: bold; font-size: 10pt; }
</style>
</head>
<body>
  <div class="header">
    <h1>{{ data.name }}</h1>
    {% if data.title %}<div class="title">{{ data.title }}</div>{% endif %}
    <div class="contact">
      {{ data.phone }}
      {% if data.email %} | <a href="mailto:{{ data.email }}">{{ data.email }}</a>{% endif %}
      {% if data.linkedin %} | <a href="{{ data.linkedin }}">LinkedIn</a>{% endif %}
      {% if data.location %}<br>{{ data.location }}{% endif %}
    </div>
  </div>

  {% if data.summary %}
  <div class="section">
    <div class="section-title">Summary</div>
    <div class="summary">{{ data.summary }}</div>
  </div>
  {% endif %}

  {% if data.skills %}
  <div class="section">
    <div class="section-title">Skills</div>
    {% if data.skills is mapping %}
      {% for category, skill_list in data.skills.items() %}
      <div class="skills-row"><strong>{{ category }}:</strong> {{ skill_list | join(', ') }}</div>
      {% endfor %}
    {% else %}
      <div class="skills-row">{{ data.skills | join(', ') }}</div>
    {% endif %}
  </div>
  {% endif %}

  {% if data.experience %}
  <div class="section">
    <div class="section-title">Experience</div>
    {% for exp in data.experience %}
    <div class="exp-item">
      <div class="exp-header">
        <div class="exp-left">{{ exp.title }}</div>
        <div class="exp-right">{{ exp.dates }}</div>
      </div>
      <div class="exp-company">{{ exp.company }}</div>
      {% if exp.bullets %}
      <ul>
        {% for bullet in exp.bullets %}
        <li>{{ bullet }}</li>
        {% endfor %}
      </ul>
      {% endif %}
    </div>
    {% endfor %}
  </div>
  {% endif %}

  {% if data.projects %}
  <div class="section">
    <div class="section-title">Projects</div>
    {% for proj in data.projects %}
    <div class="project-item">
      <span class="project-name">{{ proj.name }}</span>
      {% if proj.bullets %}
      <ul>
        {% for bullet in proj.bullets %}
        <li>{{ bullet }}</li>
        {% endfor %}
      </ul>
      {% elif proj.description %}
      <ul><li>{{ proj.description }}</li></ul>
      {% endif %}
    </div>
    {% endfor %}
  </div>
  {% endif %}

  {% if data.education %}
  <div class="section">
    <div class="section-title">Education</div>
    {% for edu in data.education %}
    <div class="edu-row">
      <div>{{ edu.degree }} <br> {{ edu.institution }}</div>
      <div class="exp-right">{{ edu.dates }}</div>
    </div>
    {% endfor %}
  </div>
  {% endif %}

  {% if data.achievements %}
  <div class="section">
    <div class="section-title">Achievements</div>
    <ul>
      {% for ach in data.achievements %}
      <li>{{ ach }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}
</body>
</html>
"""

# ─── LaTeX template (exact Overleaf format) ───
RESUME_LATEX_TEMPLATE = r"""\documentclass[a4paper,10pt]{article}
\usepackage[margin=0.7in]{geometry}
\usepackage{enumitem}
\usepackage{titlesec}
\usepackage[hidelinks]{hyperref}

\titleformat{\section}{\large\bfseries}{}{0em}{}[\titlerule]

\begin{document}

\begin{center}
    {\LARGE \textbf{<< data.name >>}} \\
    \vspace{2pt}
    << data.title if data.title else "" >> \\
    \vspace{4pt}
    << data.phone >> \;|\; \href{mailto:<< data.email >>}{<< data.email >>} \;|\;
    \href{<< data.linkedin >>}{LinkedIn} \\
    << data.location >>
\end{center}

\vspace{-8pt}

<% if data.summary %>
\section*{Summary}
<< data.summary >>

\vspace{-6pt}
<% endif %>

<% if data.skills %>
\section*{Skills}
<% if data.skills is mapping %>
<% for category, skill_list in data.skills.items() %>
\textbf{<< category >>:} << skill_list | join(', ') >> \\
<% endfor %>
<% else %>
<< data.skills | join(', ') >>
<% endif %>

\vspace{-6pt}
<% endif %>

<% if data.experience %>
\section*{Experience}
<% for exp in data.experience %>

\textbf{<< exp.title >>} \hfill << exp.dates >> \\
<< exp.company >>
\begin{itemize}[noitemsep, topsep=0pt]
<% for bullet in exp.bullets %>
    \item << bullet >>
<% endfor %>
\end{itemize}
<% endfor %>

\vspace{-6pt}
<% endif %>

<% if data.projects %>
\section*{Projects}
<% for proj in data.projects %>

\textbf{<< proj.name >>}
\begin{itemize}[noitemsep, topsep=0pt]
<% if proj.bullets is defined and proj.bullets %>
<% for bullet in proj.bullets %>
    \item << bullet >>
<% endfor %>
<% elif proj.description is defined and proj.description %>
    \item << proj.description >>
<% endif %>
\end{itemize}
<% endfor %>

\vspace{-6pt}
<% endif %>

<% if data.education %>
\section*{Education}
<% for edu in data.education %>
<< edu.degree >> \\
<< edu.institution >> \hfill << edu.dates >>
<% endfor %>

\vspace{-6pt}
<% endif %>

<% if data.achievements %>
\section*{Achievements}
\begin{itemize}[noitemsep, topsep=0pt]
<% for ach in data.achievements %>
    \item << ach >>
<% endfor %>
\end{itemize}
<% endif %>

\end{document}
"""


def _escape_latex(text: str) -> str:
    """Escape special LaTeX characters in text."""
    if not isinstance(text, str):
        return str(text)
    replacements = {
        '&': r'\&',
        '%': r'\%',
        '$': r'\$',
        '#': r'\#',
        '_': r'\_',
        '{': r'\{',
        '}': r'\}',
        '~': r'\textasciitilde{}',
        '^': r'\textasciicircum{}',
    }
    for char, escaped in replacements.items():
        text = text.replace(char, escaped)
    return text


def _escape_data(obj):
    """Recursively escape LaTeX special chars in all string values."""
    if isinstance(obj, str):
        return _escape_latex(obj)
    if isinstance(obj, dict):
        return {k: _escape_data(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_escape_data(item) for item in obj]
    return obj


def generate_pdf(tailored_data: dict) -> str:
    """Generate an ATS-friendly PDF from tailored resume data. Returns the filename."""
    template = Template(RESUME_HTML_TEMPLATE)
    html_content = template.render(data=tailored_data)

    uid = uuid.uuid4().hex[:8]
    filename = f"tailored_resume_{uid}.pdf"
    filepath = os.path.join(settings.OUTPUT_DIR, filename)

    HTML(string=html_content).write_pdf(filepath)
    return filename


def generate_latex(tailored_data: dict) -> str:
    """Generate a .tex file from tailored resume data. Returns the filename."""
    escaped_data = _escape_data(tailored_data)

    # Use custom delimiters so LaTeX braces don't conflict with Jinja
    template = Template(
        RESUME_LATEX_TEMPLATE,
        variable_start_string="<<",
        variable_end_string=">>",
        block_start_string="<%",
        block_end_string="%>",
        comment_start_string="<#",
        comment_end_string="#>",
    )
    tex_content = template.render(data=escaped_data)

    uid = uuid.uuid4().hex[:8]
    filename = f"tailored_resume_{uid}.tex"
    filepath = os.path.join(settings.OUTPUT_DIR, filename)

    with open(filepath, "w", encoding="utf-8") as f:
        f.write(tex_content)

    return filename
