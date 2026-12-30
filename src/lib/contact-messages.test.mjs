import test from 'node:test'
import assert from 'node:assert/strict'
import { mailtoHref } from './contact-messages.mjs'

test('mailtoHref keeps a normal address readable', () => {
  assert.equal(mailtoHref('ana@example.com'), 'mailto:ana@example.com')
  assert.equal(mailtoHref('ana+trip@example.com'), 'mailto:ana%2Btrip@example.com')
})

test('mailtoHref cannot be used to add recipients or headers', () => {
  assert.equal(mailtoHref('a@b.co?bcc=x@y.co&subject=hi'), 'mailto:a@b.co%3Fbcc%3Dx@y.co%26subject%3Dhi')
  assert.ok(!mailtoHref('a@b.co,c@d.co').includes(','))
})
