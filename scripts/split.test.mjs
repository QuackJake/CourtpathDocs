import test from 'node:test';
import assert from 'node:assert/strict';
import {split} from './split.mjs';

const sample = `# **Filing** {#filing}

## **1\\. File a case**

See [the error](#bad-pdf) and ![][image1].

\`\`\`
# not a heading
\`\`\`

## Errors

### Bad PDF

Text.

[image1]: <data:image/png;base64,iVBORw0KGgo=>
`;

test('splits a Google Docs style export into categories and articles', () => {
  const {outputs, catalog, warnings} = split([{name: 'help.md', text: sample}]);
  assert.deepEqual(catalog.map((c) => c.title), ['Filing']);
  assert.deepEqual(catalog[0].articles.map((a) => a.title), ['1. File a case', 'Errors']);
  const page = outputs.get('filing/1-file-a-case.md');
  assert.match(page, /\.\.\/filing\/errors\.md#bad-pdf/);
  assert.match(page, /# not a heading/);
  assert.match(page, /!\[\]\(<?\.\.\/_img\/help-0-image1\.png>?\)/);
  assert.ok(outputs.has('_img/help-0-image1.png'));
  assert.match(outputs.get('filing/errors.md'), /^## Bad PDF$/m);
  assert.deepEqual(warnings, []);
});

test('uses the file name when there is no Heading 1', () => {
  const {catalog} = split([{name: 'quick-tips.md', text: '## One\n\nText'}]);
  assert.equal(catalog[0].title, 'quick tips');
});

test('a heading that only holds a picture keeps the picture', () => {
  const {outputs} = split([{name: 'a.md', text: '# Cat\n## Page\nText\n## ![][image1]\nMore\n\n[image1]: <data:image/png;base64,aGk=>'}]);
  assert.match(outputs.get('cat/page.md'), /!\[\]\(\.\.\/_img\//);
});
