import type { CheckResult, CredentialField, ProviderAdapter } from '@openheygen/contracts';
import { Button, Field, IconButton, Notice } from '@openheygen/ui-theme';
import { CircleCheck, CircleX, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../services.tsx';
import { isRemembered, loadCredentials } from '../../settings.ts';
import { useTask } from '../common/use-task.ts';

const CHECK_MS = 30_000;
/** Key fields come from the source's own description, so a new source needs no changes here. */
export function Connection({ provider }: { provider: ProviderAdapter }) {
  const app = useApp(); const { id, name, credentials: fields, keyUrl, docsUrl } = provider.manifest;
  const [values, setValues] = useState(() => loadCredentials(id)); const [remember, setRemember] = useState(() => isRemembered(id));
  const [result, setResult] = useState<CheckResult | null>(null); const task = useTask();
  const missing = fields.filter((f) => f.required && !values[f.key]?.trim() && !f.defaultValue);
  const change = (next: Record<string, string>, keep = remember) => { setValues(next); setRemember(keep); setResult(null); task.cancel(); app.setCredentials(id, next, keep); };
  const test = () => { setResult(null); void task.run(async ({ signal }) => {
    const limit = AbortSignal.timeout(CHECK_MS);
    try { return await provider.check({ credentials: app.credentialsFor(id), signal: AbortSignal.any([signal, limit]) }); }
    catch (e) { if (limit.aborted) throw new Error(`${name} did not answer within ${CHECK_MS / 1000} seconds. Check that it is running, then try again.`); throw e; }
  }).then((r) => { if (r) setResult(r); }); };
  return <div className="pg-stack">
    {fields.map((f) => <CredentialInput key={f.key} field={f} value={values[f.key] ?? ''} onChange={(v) => change({ ...values, [f.key]: v.trim() })} />)}
    {fields.length ? <label className="pg-choice"><input type="checkbox" role="switch" checked={remember} onChange={(e) => change(values, e.target.checked)} /><span>Remember on this device
      <small className="muted">{remember ? `Saved in this browser until you delete it. Anyone using this browser, and any other page on ${location.host}, could read it.` : 'Off: this lasts until you close the tab. If your browser reopens closed tabs, it can come back with them.'}</small></span></label> : null}
    <div className="pg-row"><Button onClick={test} disabled={task.busy || missing.length > 0}>{task.busy ? 'Testing...' : 'Test connection'}</Button>
      {keyUrl ? <a href={keyUrl} target="_blank" rel="noopener noreferrer">Get a key</a> : null}{docsUrl ? <a href={docsUrl} target="_blank" rel="noopener noreferrer">Read the guide</a> : null}
      {Object.values(values).some(Boolean) ? <Button variant="quiet" onClick={() => change({}, false)}>Forget what I entered</Button> : null}
      {missing.length ? <span className="small muted">Fill in {missing.map((f) => f.label.toLowerCase()).join(' and ')} first.</span> : null}</div>
    <div aria-live="polite">{result ? <Notice tone={result.ok ? 'info' : 'danger'} icon={result.ok ? <CircleCheck size={17} className="pg-ok" /> : <CircleX size={17} />}>{result.message}</Notice> : task.error ? <Notice tone="danger" icon={<CircleX size={17} />}>{task.error}</Notice> : null}</div>
  </div>;
}
function CredentialInput({ field: f, value, onChange }: { field: CredentialField; value: string; onChange: (v: string) => void }) {
  const [shown, setShown] = useState(false);
  return <Field label={f.required ? f.label : `${f.label} (optional)`} help={f.help}><span className="pg-secret">
    <input className="input" type={f.secret && !shown ? 'password' : 'text'} autoComplete="off" spellCheck={false} autoCapitalize="none" placeholder={f.placeholder ?? f.defaultValue} value={value} onChange={(e) => onChange(e.target.value)} />
    {f.secret ? <IconButton label={shown ? `Hide ${f.label}` : `Show ${f.label}`} onClick={() => setShown(!shown)}>{shown ? <EyeOff size={16} /> : <Eye size={16} />}</IconButton> : null}</span></Field>;
}
