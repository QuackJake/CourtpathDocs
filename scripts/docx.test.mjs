import test from 'node:test';
import assert from 'node:assert/strict';
import {docxToMarkdown} from './docx.mjs';

test('rejects a file that is not a Word document', async () => {
  await assert.rejects(docxToMarkdown(Buffer.from('not a zip'), 'a.docx'));
});
