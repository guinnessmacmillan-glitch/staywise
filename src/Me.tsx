import { useState, type FormEvent } from 'react'
import { localDay, type stats } from '../shared/progress.ts'
import type { Career } from '../shared/types.ts'
import { careers } from '../shared/careers.ts'
import { gear, learned, rank } from '../shared/almo.ts'
import { stories } from '../shared/stories.ts'
import { Almo, Says } from './Almo.tsx'
import { Perch } from './stage/Stage.tsx'
import { light } from './App.tsx'
import { deleteAccount, enter, hasAccounts, leave, useStore } from './store.ts'

function useAction() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const run = async (f: () => Promise<void>) => {
    setBusy(true); setError('')
    try { await f() } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  return { error, busy, run }
}

function AccountForm() {
  const [kind, setKind] = useState<'signup' | 'login'>('signup')
  const { error, busy, run } = useAction()
  const signup = kind === 'signup'
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    void run(() => enter(kind, String(f.get('email')), String(f.get('password')), f.get('over13') === 'on'))
  }
  return (
    <form onSubmit={submit}>
      <h2>{signup ? 'Save your progress' : 'Welcome back'}</h2>
      <p>{signup ? 'Right now it lives only in this browser. Make an account to keep it and use it on any device.' : 'Log in to pick up where you left off.'}</p>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" required />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" minLength={signup ? 8 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} required />
      {signup && <label className="check"><input id="over13" name="over13" type="checkbox" required /> I am 13 or older</label>}
      <p role="alert" className="error">{error}</p>
      <button className="btn" disabled={busy}>{signup ? 'Create account' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => setKind(signup ? 'login' : 'signup')}>{signup ? 'I already have an account' : 'I need an account'}</button>
    </form>
  )
}

function Account({ email, unsaved }: { email: string; unsaved: boolean }) {
  const [removing, setRemoving] = useState(false)
  const { error, busy, run } = useAction()
  return (
    <form onSubmit={e => { e.preventDefault(); const pw = String(new FormData(e.currentTarget).get('password')); void run(() => deleteAccount(pw)) }}>
      <h2>Your account</h2>
      <p>{email}</p>
      <p>{unsaved ? 'Some progress is only on this device. Log out and in again if this does not clear once you are online.' : 'Progress saved.'}</p>
      {removing && <>
        <p>This permanently deletes your account and all progress. Enter your password to confirm.</p>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </>}
      <p role="alert" className="error">{error}</p>
      {removing
        ? <><button className="btn danger" disabled={busy}>Delete forever</button><button type="button" className="link" onClick={() => setRemoving(false)}>Keep my account</button></>
        : <><button type="button" className="btn" disabled={busy || unsaved} onClick={() => void run(leave)}>Log out</button><button type="button" className="link" onClick={() => setRemoving(true)}>Delete account</button></>}
    </form>
  )
}

export function Me({ s, career }: { s: ReturnType<typeof stats>; career?: Career }) {
  const r = rank(s.done.size)
  const notes = [...s.done].reverse()
  const { email, unsaved } = useStore()
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d })
  return (
    <div className="me band">
      <section>
        <div className="who">
          <Perch world={career?.id ?? 'home'} mood={notes.length ? 'happy' : 'listen'} wears={career?.id} level={r.level} cutKey="me" />
          <Says>{!notes.length ? 'My notebook is empty. My confidence is not.' : r.next ? <>Teach me <b>{r.next} more {r.next === 1 ? 'lesson' : 'lessons'}</b> and I get promoted.</> : 'I made Teammate. Please keep checking my work.'}</Says>
        </div>
        <h1>Almo, your {r.name.toLowerCase()}</h1>
        <dl>
          <div><dt>Total XP</dt><dd>{s.xp}</dd></div>
          <div><dt>Day streak</dt><dd>{s.streak}</dd></div>
        </dl>
        <h2>How you stay needed</h2>
        {notes.length
          ? <ul className="notes">{notes.map(id => <li key={id}><b>{stories[id].move}</b><span>Almo learned: {learned[id]}</span></li>)}</ul>
          : <p>Each lesson adds one real step to your playbook here. <a href="#explore">Pick a job to try</a></p>}
        <h2>Gear</h2>
        <ul className="gear">{careers.map(c => {
          const got = s.done.has(c.taster.id)
          return <li key={c.id} className={got ? '' : 'locked'} style={light(c.id)}><a href={'#career-' + c.id}><Almo wears={got ? c.id : undefined} mood={got ? 'proud' : 'listen'} /><b>{got ? gear[c.id] : 'Not yet'}</b><span>{c.short}</span></a></li>
        })}</ul>
        <h2>Last 7 days</h2>
        <ol className="week">{week.map(d => {
          const on = s.days.has(localDay(d))
          return <li key={+d} className={on ? 'on' : ''}><i aria-hidden="true" />{d.toLocaleDateString(undefined, { weekday: 'short' })}<span className="sr">{on ? ', learned' : ', no lesson'}</span></li>
        })}</ol>
      </section>
      {hasAccounts
        ? email ? <Account email={email} unsaved={unsaved} /> : <AccountForm />
        : <section><h2>You are playing as a guest</h2><p>Your progress is kept in this browser only. Clearing your browser data erases it. There are no accounts yet.</p></section>}
    </div>
  )
}
