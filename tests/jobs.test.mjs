import assert from 'node:assert/strict';
import test from 'node:test';
import { jobApplicationEmail } from '../lib/jobs.ts';

test('the application email includes the saved details and the original PDF bytes', () => {
  const application = {
    id: 'application-fixture',
    jobTitle: 'Mathematics & Physics\r\nteacher #2',
    applicantName: 'Zoë & Sam',
    email: 'applicant+school@example.test',
    phone: '+254 700 000 000',
    dateApplied: '2026-12-15',
    resumeUrl: '/api/admin/leads/application-fixture/document',
  };
  const pdf = Buffer.from('%PDF-1.7\nfixture');
  const email = jobApplicationEmail(application, 'candidate-cv', pdf.toString('base64'));

  assert.deepEqual(email.to, ['creativeallstarsacademy@gmail.com']);
  assert.equal(email.from, 'Creative All Stars Academy Careers <applications@careers.creativeallstarsacademy.sc.ke>');
  assert.equal(email.subject, 'Job application: Mathematics & Physics teacher #2');
  for (const detail of [application.id, application.jobTitle, application.applicantName, application.email, application.phone, application.dateApplied]) {
    assert.ok(email.text.includes(detail));
  }
  assert.ok(!email.text.includes(application.resumeUrl));
  assert.equal(email.attachments.length, 1);
  assert.equal(email.attachments[0].filename, 'candidate-cv.pdf');
  assert.deepEqual(Buffer.from(email.attachments[0].content, 'base64'), pdf);
});
