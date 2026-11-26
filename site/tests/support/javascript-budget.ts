const executableScriptTypes = new Set([
  '',
  'module',
  'text/javascript',
  'application/javascript',
]);

export function executableInlineJavaScriptBytes(html: string): number {
  let bytes = 0;

  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attributes = match[1];
    if (/\bsrc\s*=/i.test(attributes)) continue;

    const type = (
      attributes.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.slice(
        1,
      ) ?? []
    ).find((value) => value !== undefined)?.trim().toLowerCase() ?? '';

    const executable =
      executableScriptTypes.has(type) || type.endsWith('+javascript');
    if (executable) bytes += Buffer.byteLength(match[2], 'utf8');
  }

  return bytes;
}
