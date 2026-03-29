import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export async function tailorResume(resumeFile, jobDescription, useN8n = false) {
  const formData = new FormData();
  formData.append('resume_file', resumeFile);
  formData.append('job_description', jobDescription);
  formData.append('use_n8n', useN8n);

  const response = await api.post('/tailor', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export function getDownloadUrl(jobId) {
  return `/api/download/${jobId}`;
}

export function getTexDownloadUrl(jobId) {
  return `/api/download/${jobId}/tex`;
}
