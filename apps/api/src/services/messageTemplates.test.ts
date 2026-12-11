import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeSlackText, getSlackBody } from './messageTemplates.js';

const base = {
  url: 'https://github.com/acme/api/pull/1',
  repoFullName: 'acme/api',
  prNumber: 1,
  authorGithub: 'octocat'
};

test('escapeSlackText neutralises Slack control sequences', () => {
  assert.equal(escapeSlackText('<!channel> & <https://evil.example|x>'), '&lt;!channel&gt; &amp; &lt;https://evil.example|x&gt;');
});

test('getSlackBody escapes a hostile PR title in every tone', () => {
  for (const tone of ['clean', 'friendly', 'epic', 'dramatic', 'direct'] as const) {
    const body = getSlackBody({ ...base, title: 'Fix <!channel> <https://evil.example|login>' }, tone);
    assert.ok(!body.includes('<!channel>'), tone);
    assert.ok(!body.includes('<https://evil.example'), tone);
    assert.ok(body.includes('&lt;!channel&gt;'), tone);
  }
});

test('getSlackBody escapes the summary of a ticket-prefixed title', () => {
  const body = getSlackBody({ ...base, title: 'ABC-12: <!here> please' }, 'clean');
  assert.ok(body.startsWith('*ABC-12:* &lt;!here&gt; please'));
});
