import { useState } from 'react';
import { validVid, type PortVlan } from '../engine/vlan';
import { useTranslation, type TranslationKey } from '../i18n';
import { usePendingForm } from '../persistence/usePendingForm';
import { useStore } from '../store';

function decimalVid(text: string) {
  const value = Number(text.trim());
  return /^\d+$/.test(text.trim()) && validVid(value) ? value : undefined;
}

/** Mount per effective policy: Undo, reload and external edits replace the draft together. */
export function SwitchVlanEditor({ deviceId, port, policy }: { deviceId: string; port: string; policy: PortVlan }) {
  const { t } = useTranslation();
  const access = typeof policy === 'number';
  const initialMode = access ? 'access' : 'trunk';
  const [mode, setMode] = useState(initialMode);
  const initialVid = String(access ? policy : policy.nativeVlan ?? policy.allowedVlans[0] ?? 1);
  const initialList = access ? initialVid : policy.allowedVlans.join(', ');
  const initialNative = access ? '' : String(policy.nativeVlan ?? '');
  const [vid, setVid] = useState(initialVid);
  const [list, setList] = useState(initialList);
  const [native, setNative] = useState(initialNative);
  const [error, setError] = useState<TranslationKey>();
  const dirty = mode !== initialMode || (mode === 'access' ? vid !== initialVid : list !== initialList || native !== initialNative);
  usePendingForm(() => dirty);

  function apply() {
    let next: PortVlan;
    if (mode === 'access') {
      const id = decimalVid(vid);
      if (id === undefined) return setError('navigation.badVid');
      next = id;
    } else {
      const ids = list.split(',').map(decimalVid);
      if (!ids.every((id): id is number => id !== undefined)) return setError('navigation.badVlanList');
      if (new Set(ids).size !== ids.length) return setError('navigation.duplicateVid');
      const nativeVlan = native.trim() ? decimalVid(native) : undefined;
      if (native.trim() && nativeVlan === undefined) return setError('navigation.badVid');
      if (nativeVlan !== undefined && !ids.includes(nativeVlan)) return setError('navigation.nativeNotAllowed');
      next = { allowedVlans: ids, ...(nativeVlan === undefined ? {} : { nativeVlan }) };
    }
    if (!useStore.getState().configureSwitchVlan(deviceId, port, policy, next)) return setError('navigation.draftValueStale');
    // Equivalent edits (spacing, ordering, leading zeroes) do not create history.
    setVid(typeof next === 'number' ? String(next) : initialVid);
    if (typeof next !== 'number') {
      setList([...next.allowedVlans].sort((a, b) => a - b).join(', '));
      setNative(String(next.nativeVlan ?? ''));
    }
    setError(undefined);
  }

  return <form className="switch-vlan-editor" aria-label={port} onSubmit={event => { event.preventDefault(); apply(); }}>
    <label>{t('navigation.portMode')}<select name="mode" value={mode} onChange={event => {
      setMode(event.target.value); setError(undefined);
    }}><option value="access">{'Access'}</option><option value="trunk">{'Trunk'}</option></select></label>
    {mode === 'access' ? <label>VLAN<input className="iface-ip" name="vid" inputMode="numeric"
      aria-label={t('navigation.vlanField', { iface: port })} value={vid}
      onBlur={() => { if (access && dirty) apply(); }}
      onChange={event => { setVid(event.target.value); setError(undefined); }} /></label> : <>
      <label>{t('navigation.allowedVlans')}<input className="iface-ip" name="allowed" value={list} placeholder="10,20,30"
        onChange={event => { setList(event.target.value); setError(undefined); }} /></label>
      <label>{t('navigation.nativeVlan')}<input className="iface-ip" name="native" inputMode="numeric"
        placeholder={t('navigation.noVlan')} value={native} onChange={event => { setNative(event.target.value); setError(undefined); }} /></label>
    </>}
    {error && <span className="switch-vlan-error" role="alert">{t(error)}</span>}
    {dirty && !(access && mode === 'access') && <div className="switch-vlan-actions">
      <button type="submit" className="mini-btn">{t('navigation.applyVlan')}</button>
      <button type="button" className="mini-btn" onClick={() => {
        setMode(initialMode); setVid(initialVid); setList(initialList); setNative(initialNative); setError(undefined);
      }}>{t('common.cancel')}</button>
    </div>}
  </form>;
}
