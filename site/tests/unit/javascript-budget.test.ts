import { describe, expect, it } from 'vitest';
import { executableInlineJavaScriptBytes } from '../support/javascript-budget';

describe('medición de JavaScript inline', () => {
  it('cuenta scripts ejecutables y excluye JSON-LD y scripts externos', () => {
    const html = `
      <script type="application/ld+json">{"name":"CHILSBEL"}</script>
      <script type="module">const menu = true;</script>
      <script>console.log("booking");</script>
      <script src="/_astro/external.js"></script>
    `;

    expect(executableInlineJavaScriptBytes(html)).toBe(
      Buffer.byteLength('const menu = true;') +
        Buffer.byteLength('console.log("booking");'),
    );
  });

  it('mide bytes UTF-8 y no cuenta tipos no ejecutables', () => {
    const html = `
      <script type="module">const texto = "áéíóú";</script>
      <script type="importmap">{"imports":{}}</script>
      <script type="application/json">{"datos":true}</script>
    `;

    expect(executableInlineJavaScriptBytes(html)).toBe(
      Buffer.byteLength('const texto = "áéíóú";'),
    );
  });
});
