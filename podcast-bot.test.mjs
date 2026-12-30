import test from 'node:test';
import assert from 'node:assert/strict';
import { post, createSummarizer, parseNotes, makeNotes, formatNotes } from './podcast-bot.mjs';

test('AI rate limit handling', async t => {
  async function run(responses, action) {
    const waits = [];
    let calls = 0;
    const mock = t.mock.method(globalThis, 'fetch', async () => {
      const response = responses[Math.min(calls++, responses.length - 1)];
      return new Response(JSON.stringify(response.body ?? {}), {
        status: response.status ?? 429, headers: response.headers,
      });
    });
    try {
      await action(() => post('https://example.com', {}, 'AI', 1000, {}, {
        retry429: true, wait: async ms => waits.push(ms),
      }), waits, () => calls);
    } finally { mock.mock.restore(); }
  }

  await run([{ headers: { 'retry-after': '2' } }, { status: 200, body: { ok: true } }], async (request, waits, calls) => {
    assert.deepEqual(await request(), { ok: true });
    assert.deepEqual(waits, [2000]);
    assert.equal(calls(), 2);
  });
  await run([{}], async (request, waits, calls) => {
    await assert.rejects(request(), /request\/token limits/);
    assert.deepEqual(waits, [5000, 10000, 20000]);
    assert.equal(calls(), 4);
  });
  await run([{ body: { error: { code: 'insufficient_quota', message: 'secret' } } }], async (request, waits, calls) => {
    await assert.rejects(request(), error => /quota or credits/.test(error.message) && !error.message.includes('secret'));
    assert.equal(calls(), 1);
    assert.deepEqual(waits, []);
  });
  for (const retryAfter of ['120', new Date(Date.now() + 120_000).toUTCString()]) {
    await run([{ headers: { 'retry-after': retryAfter } }], async (request, waits, calls) => {
      await assert.rejects(request(), /Retry after at least/);
      assert.equal(calls(), 1);
      assert.deepEqual(waits, []);
    });
  }
  await run([{ status: 401 }], async (request, waits, calls) => {
    await assert.rejects(request(), /HTTP 401/);
    assert.equal(calls(), 1);
    assert.deepEqual(waits, []);
  });
  await run([{}], async () => {
    await assert.rejects(post('https://example.com', {}, 'Telegram', 1000), /Telegram returned HTTP 429/);
  });
  await run([{ body: { error: { code: 'insufficient_quota' } } }], async () => {
    const generate = createSummarizer({ AI_PROVIDER: 'compatible', AI_BASE_URL: 'https://example.com/v1', AI_MODEL: 'test', AI_API_KEY: 'test' });
    await assert.rejects(generate('input', 'instructions', {}), /AI provider \(example.com\).*quota or credits/);
  });
});

test('notes parsing accepts complete JSON with formatting and validates fields', () => {
  const fields = { notes: { type: 'string' } };
  const expected = { notes: 'A quote: "hello" and braces {like this}.' };
  const json = JSON.stringify(expected);
  for (const output of [json, '```json\n' + json + '\n```', 'Here are the notes:\n' + json + '\nDone.', [{ type: 'text', text: json }]]) {
    assert.deepEqual(parseNotes(output, fields), expected);
  }
  for (const output of ['', null, '{"notes":"unfinished', '{"outer":{"notes":"nested"}', '{"notes":12}', '[]', 'null', json + json]) {
    assert.throws(() => parseNotes(output, fields));
  }
});

test('retains more than ten interesting questions and their detailed answers', async () => {
  let calls = 0;
  const questions = Array.from({ length: 15 }, (_, i) => ({
    questionLine: i + 1, question: 'Question ' + (i + 1) + '?',
    answer: 'Explanation ' + (i + 1) + '.\n\nExample and qualifications.',
  }));
  const result = await makeNotes(questions.map(item => item.question).join('\n'), async () => {
    if (calls++ === 0) return {
      notes: 'The episode explains mechanisms and tradeoffs.', questions,
    };
    return { heading: 'Topic', summary: 'Overview' };
  });
  assert.equal(calls, 2);
  assert.equal(result.questions.length, 15);
  assert.deepEqual(result.questions.map(item => item.questionLine), questions.map(item => item.questionLine));
  assert.deepEqual(result.questions[14].answers, [questions[14].answer]);
  assert.match(formatNotes(result), /15\. Q: Question 15\?\nA: Explanation 15\.\n\nExample and qualifications\./);
});

test('answers continuing across sections retain all details', async () => {
  let calls = 0;
  const result = await makeNotes('How does it work? ' + 'x'.repeat(6400) + '\n' + 'y'.repeat(200), async () => {
    calls++;
    if (calls < 3) return { notes: 'Mechanism.', questions: [{
      questionLine: 1, question: 'How does it work?',
      answer: calls === 1 ? 'Initial explanation.\n\nConcrete example.' : 'Further evidence and caveats.',
    }] };
    return { heading: 'Topic', summary: 'Overview' };
  });
  assert.equal(calls, 3);
  assert.equal(result.questions.length, 1);
  assert.match(formatNotes(result), /Concrete example\.\n\nFurther evidence and caveats\./);
});

test('handles episodes without answered interview questions', async () => {
  let calls = 0;
  const result = await makeNotes('A discussion without interview questions.', async () => calls++ === 0
    ? { notes: 'A discussion.', questions: [] }
    : { heading: 'Discussion', summary: 'Overview' });
  assert.match(formatNotes(result), /No substantive answered interview questions/);
});

test('compatible summaries retry format failures once and diagnose other failures', async t => {
  const fields = { notes: { type: 'string' } };
  const good = { message: { content: '{"notes":"Complete"}' }, finish_reason: 'stop' };
  const generate = createSummarizer({ AI_PROVIDER: 'compatible', AI_BASE_URL: 'https://api.apinex.bond/v1', AI_MODEL: 'test', AI_API_KEY: 'test' });
  for (const scenario of [
    { choices: [{ message: { content: 'Not JSON' } }, good], success: true },
    { choices: [{ message: { content: null } }, good], success: true },
    { choices: [{ ...good, finish_reason: 'length' }, good], success: true },
    { choices: [{ message: { content: '{"notes":5}' } }, good], success: true },
    { choices: [{ message: { content: 'Not JSON' } }], error: /readable JSON.*one retry/, calls: 2 },
    { choices: [{ ...good, finish_reason: 'length' }], error: /output limit.*one retry/, calls: 2 },
    { choices: [undefined], error: /no completion/, calls: 1 },
    { choices: [{ message: { refusal: 'Refused' } }], error: /declined/, calls: 1 },
  ]) {
    const requests = [];
    const mock = t.mock.method(globalThis, 'fetch', async (_url, options) => {
      requests.push(JSON.parse(options.body));
      const choice = scenario.choices[Math.min(requests.length - 1, scenario.choices.length - 1)];
      return new Response(JSON.stringify({ choices: choice ? [choice] : [] }));
    });
    try {
      if (scenario.success) assert.deepEqual(await generate('source transcript', 'instructions', fields), { notes: 'Complete' });
      else await assert.rejects(generate('source transcript', 'instructions', fields), scenario.error);
      assert.equal(requests.length, scenario.calls ?? 2);
      assert.equal(requests[0].temperature, 0);
      if (requests.length === 2) {
        assert.match(requests[1].messages[0].content, /previous attempt/);
        assert.equal(requests[1].messages[1].content, 'source transcript');
      }
    } finally { mock.mock.restore(); }
  }
});
