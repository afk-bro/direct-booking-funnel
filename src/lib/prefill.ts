type Translate = (key: string, vars?: Record<string, string>) => string;

export type PrefillKind = 'brand' | 'property' | 'room';

type VarsFor<K extends PrefillKind> =
  K extends 'brand' ? { brand: string } :
  K extends 'property' ? { propertyName: string } :
  K extends 'room' ? { roomName: string; propertyName: string } :
  never;

export function buildPrefill<K extends PrefillKind>(
  t: Translate,
  kind: K,
  vars: VarsFor<K>
): string {
  // Validate that all expected vars are present
  const required: string[] =
    kind === 'brand' ? ['brand']
    : kind === 'property' ? ['propertyName']
    : ['roomName', 'propertyName'];
  for (const name of required) {
    if (!(name in vars) || !(vars as Record<string, string>)[name]) {
      throw new Error(`buildPrefill: missing required var "${name}" for kind "${kind}"`);
    }
  }
  return t(`prefill.${kind}`, vars as Record<string, string>);
}
