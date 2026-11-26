const exactOrCaretSemver =
  /^\^?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export function isRegistrySemverSpec(spec: string): boolean {
  return exactOrCaretSemver.test(spec);
}
