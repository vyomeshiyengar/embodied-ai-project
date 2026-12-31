/**
 * The stakeholder roundtable on a sector's Overview (React island). The category cards on the page and this
 * scene stay in step through two window events: `eacp-stake-select` (page to scene) and `eacp-stake-picked`
 * (scene to page). Mirrors WorldIsland.tsx.
 */
import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import type { StakeGroup } from './Roundtable';
import './world.css';

const Roundtable = lazy(() => import('./Roundtable'));

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="world-hint static">The 3D view needs WebGL. The cards above still work.</p> : this.props.children; }
}

export default function StakeholderIsland({ groups }: { groups: StakeGroup[] }) {
  const [sel, setSel] = useState<string | undefined>();
  const [resetKey, setResetKey] = useState(0);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPaused(document.documentElement.dataset.motion === 'reduce' ||
      (document.documentElement.dataset.motion !== 'full' && preference.matches));
    sync();
    window.addEventListener('eacp-motion-change', sync);
    preference.addEventListener('change', sync);
    return () => { window.removeEventListener('eacp-motion-change', sync); preference.removeEventListener('change', sync); };
  }, []);
  useEffect(() => {
    const on = (e: Event) => setSel((e as CustomEvent<string | null>).detail ?? undefined);
    window.addEventListener('eacp-stake-select', on);
    window.dispatchEvent(new Event('eacp-stake-ready'));
    return () => window.removeEventListener('eacp-stake-select', on);
  }, []);
  const choose = (key?: string) => {
    setSel(key);
    window.dispatchEvent(new CustomEvent('eacp-stake-picked', { detail: key ?? null }));
  };
  return (
    <div className="world-wrap stake-wrap" data-stake-world data-paused={paused} data-selected={sel ?? ''}>
      <Boundary>
        <Suspense fallback={<p className="world-hint static">Loading the 3D view</p>}>
          <Roundtable groups={groups} selected={sel} onSelect={choose} resetKey={resetKey} paused={paused} />
        </Suspense>
      </Boundary>
      <button type="button" className="world-reset" onClick={() => { choose(undefined); setResetKey((k) => k + 1); }}>Reset view</button>
      <button type="button" className="world-pause" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>{paused ? 'Play animation' : 'Pause animation'}</button>
      <p className="world-hint" aria-hidden="true">Hover a group to see who it includes</p>
    </div>
  );
}
