/** A single 802.1Q customer tag. The simulation models the VID only. */
export interface VlanTag {
  readonly vid: number;
}

export interface TrunkConfig {
  readonly allowedVlans: readonly number[];
  readonly nativeVlan?: number;
}

/** An Access VID or the complete Trunk configuration of one port. */
export type PortVlan = number | TrunkConfig;

export function samePortVlan(a: PortVlan, b: PortVlan): boolean {
  if (typeof a === 'number' || typeof b === 'number') return a === b;
  return a.nativeVlan === b.nativeVlan && a.allowedVlans.length === b.allowedVlans.length &&
    a.allowedVlans.every((vid, i) => vid === b.allowedVlans[i]);
}

export function validVid(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 4094;
}

export function validTrunk(value: unknown): value is TrunkConfig {
  if (!value || typeof value !== 'object' || !('allowedVlans' in value)) return false;
  const allowed = value.allowedVlans;
  if (!Array.isArray(allowed) || allowed.length > 4094 || !Array.from(allowed).every(validVid) ||
      new Set(allowed).size !== allowed.length) return false;
  return !('nativeVlan' in value) || (validVid(value.nativeVlan) && allowed.includes(value.nativeVlan));
}
