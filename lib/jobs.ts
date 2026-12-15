import type { Job, JobApplication } from '@/types';

export const careersEmail = 'creativeallstarsacademy@gmail.com';

export function isJobOpen(job: Job, today = new Date().toISOString().slice(0, 10)) {
  return job.isActive !== false && job.deadline >= today;
}

export function jobApplicationGmailUrl(application: Pick<JobApplication, 'id' | 'jobTitle' | 'applicantName' | 'email' | 'phone'>) {
  const draft = new URL('https://mail.google.com/mail/');
  const body = [
    'Hello Creative All Stars Academy,',
    '',
    `I am applying for the ${application.jobTitle} vacancy.`,
    '',
    `Name: ${application.applicantName}`,
    `Email: ${application.email}`,
    `Phone: ${application.phone}`,
    `Application reference: ${application.id}`,
    '',
    'I submitted my PDF CV through the school website with this application.',
  ].join('\n');
  draft.search = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: careersEmail,
    su: `Job application: ${application.jobTitle}`,
    body,
  }).toString();
  return draft.href;
}
