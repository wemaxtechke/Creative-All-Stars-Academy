import type { Job, JobApplication } from '@/types';

export const careersEmail = 'creativeallstarsacademy@gmail.com';

export function isJobOpen(job: Job, today = new Date().toISOString().slice(0, 10)) {
  return job.isActive !== false && job.deadline >= today;
}

export function jobApplicationEmail(
  application: Pick<JobApplication, 'id' | 'jobTitle' | 'applicantName' | 'email' | 'phone' | 'dateApplied'>,
  filename: string,
  pdfBase64: string,
) {
  return {
    from: 'Creative All Stars Academy Careers <applications@careers.creativeallstarsacademy.sc.ke>',
    to: [careersEmail],
    subject: `Job application: ${application.jobTitle.replace(/[\r\n]+/g, ' ')}`,
    text: [
      `Vacancy: ${application.jobTitle}`,
      `Applicant: ${application.applicantName}`,
      `Email: ${application.email}`,
      `Phone: ${application.phone}`,
      `Date applied: ${application.dateApplied}`,
      `Application reference: ${application.id}`,
      '',
      'The PDF CV is attached. The application is also available in the school dashboard.',
    ].join('\n'),
    attachments: [{
      filename: filename.endsWith('.pdf') ? filename : `${filename}.pdf`,
      content: pdfBase64,
    }],
  };
}
