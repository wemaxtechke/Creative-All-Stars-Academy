import assert from 'node:assert/strict';
import test from 'node:test';
import { jobApplicationGmailUrl } from '../lib/jobs.ts';

test('the Gmail draft addresses the careers inbox and preserves the saved application details', () => {
  const application = {
    id: 'application-fixture',
    jobTitle: 'Mathematics & Physics teacher #2',
    applicantName: 'Zoë & Sam',
    email: 'applicant+school@example.test',
    phone: '+254 700 000 000',
    resumeUrl: '/api/admin/leads/application-fixture/document',
  };
  const draft = new URL(jobApplicationGmailUrl(application));

  assert.equal(draft.origin, 'https://mail.google.com');
  assert.equal(draft.searchParams.get('view'), 'cm');
  assert.equal(draft.searchParams.get('to'), 'creativeallstarsacademy@gmail.com');
  assert.equal(draft.searchParams.get('su'), `Job application: ${application.jobTitle}`);
  const body = draft.searchParams.get('body');
  for (const detail of [application.id, application.jobTitle, application.applicantName, application.email, application.phone]) {
    assert.ok(body.includes(detail));
  }
  assert.ok(!draft.href.includes(encodeURIComponent(application.resumeUrl)));
});
