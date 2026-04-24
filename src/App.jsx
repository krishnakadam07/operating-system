import { useState, useMemo, useEffect } from 'react';
import { MODES, safetyAlgorithm, requestAlgorithm, validateState } from './banker';
import Header from './components/Header';
import Controls from './components/Controls';
import ResourceInputs from './components/ResourceInputs';
import ProcessTable from './components/ProcessTable';
import ExecutionOrder from './components/ExecutionOrder';
import StateFlow from './components/StateFlow';
import WorkPanel from './components/WorkPanel';
import TraceLog from './components/TraceLog';
import ResultPanel from './components/ResultPanel';
import RequestForm from './components/RequestForm';
import RequestTrace from './components/RequestTrace';
import './App.css';

// Distinct process colors — same palette as the scheduler.
const PROCESS_COLORS = [
  '#f59e0b', // amber
  '#10b981', // emerald
  '#3b82f6', // blue
  '#ec4899', // pink
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ef4444', // red
  '#84cc16', // lime
];

// Classic OS-textbook example (Silberschatz): 5 processes, 3 resource types.
// Safe sequence: P1 → P3 → P4 → P0 → P2
const DEFAULT_STATE = {
  numResources: 3,
  available: [3, 3, 2],
  processes: [
    { id: 'P0', max: [7, 5, 3], alloc: [0, 1, 0] },
    { id: 'P1', max: [3, 2, 2], alloc: [2, 0, 0] },
    { id: 'P2', max: [9, 0, 2], alloc: [3, 0, 2] },
    { id: 'P3', max: [2, 2, 2], alloc: [2, 1, 1] },
    { id: 'P4', max: [4, 3, 3], alloc: [0, 0, 2] },
  ],
};

export default function App() {
  const [processes, setProcesses] = useState(DEFAULT_STATE.processes);
  const [available, setAvailable] = useState(DEFAULT_STATE.available);
  const [numResources, setNumResources] = useState(DEFAULT_STATE.numResources);
  const [mode, setMode] = useState('safety');

  // Request-mode form state
  const [requestPid, setRequestPid] = useState('P1');
  const [requestVec, setRequestVec] = useState([1, 0, 2]);

  // Playback
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const modeMeta = MODES[mode];

  // Attach consistent colors to processes
  const coloredProcesses = useMemo(
    () =>
      processes.map((p, i) => ({
        ...p,
        color: PROCESS_COLORS[i % PROCESS_COLORS.length],
      })),
    [processes]
  );

  // Validate input before running anything.
  const validation = useMemo(
    () => validateState(coloredProcesses, available),
    [coloredProcesses, available]
  );

  // Run the chosen algorithm.
  const result = useMemo(() => {
    if (!validation.valid) return null;
    if (mode === 'safety') {
      return { kind: 'safety', safety: safetyAlgorithm(coloredProcesses, available) };
    }
    return {
      kind: 'request',
      request: requestAlgorithm(
        coloredProcesses,
        available,
        requestPid,
        requestVec
      ),
    };
  }, [coloredProcesses, available, mode, requestPid, requestVec, validation]);

  // The "steps" array we scrub through. In safety mode it's the safety steps;
  // in request mode it's the 4-step request trace, followed by the nested
  // safety steps (if reached).
  const steps = useMemo(() => {
    if (!result) return [];
    if (result.kind === 'safety') return result.safety.steps;
    return result.request.trace;
  }, [result]);

  const totalSteps = steps.length;

  // Clamp the playhead at render time (no setState-in-effect needed).
  const clampedStep = Math.min(currentStep, totalSteps);

  // Playback tick — advance one step every 700ms.
  useEffect(() => {
    if (!playing || clampedStep >= totalSteps) return;
    const t = setTimeout(() => {
      setCurrentStep((c) => Math.min(c + 1, totalSteps));
    }, 700);
    return () => clearTimeout(t);
  }, [playing, clampedStep, totalSteps]);

  const resetPlayback = () => {
    setCurrentStep(0);
    setPlaying(false);
  };

  // ---------- mutations ----------
  const handleModeChange = (key) => {
    setMode(key);
    resetPlayback();
  };

  const handleNumResourcesChange = (n) => {
    const next = Math.max(1, Math.min(6, parseInt(n, 10) || 1));
    setNumResources(next);
    setAvailable((prev) => resizeVec(prev, next));
    setProcesses((prev) =>
      prev.map((p) => ({
        ...p,
        max: resizeVec(p.max, next),
        alloc: resizeVec(p.alloc, next),
      }))
    );
    setRequestVec((prev) => resizeVec(prev, next));
    resetPlayback();
  };

  const handleAvailableChange = (index, value) => {
    setAvailable((prev) =>
      prev.map((v, i) => (i === index ? Math.max(0, parseInt(value, 10) || 0) : v))
    );
    resetPlayback();
  };

  const handleAddProcess = () => {
    if (processes.length >= 8) return;
    const nextNum =
      Math.max(
        0,
        ...processes.map((p) => parseInt(p.id.replace(/\D/g, ''), 10) || 0)
      ) + 1;
    setProcesses([
      ...processes,
      {
        id: `P${nextNum}`,
        max: Array(numResources).fill(1),
        alloc: Array(numResources).fill(0),
      },
    ]);
    resetPlayback();
  };

  const handleRemoveProcess = (id) => {
    setProcesses(processes.filter((p) => p.id !== id));
    if (requestPid === id && processes.length > 1) {
      setRequestPid(processes.find((p) => p.id !== id).id);
    }
    resetPlayback();
  };

  const handleUpdateProcessVec = (id, vec, index, value) => {
    setProcesses((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              [vec]: p[vec].map((v, i) =>
                i === index ? Math.max(0, parseInt(value, 10) || 0) : v
              ),
            }
          : p
      )
    );
    resetPlayback();
  };

  const handleReset = () => {
    setProcesses(DEFAULT_STATE.processes);
    setAvailable(DEFAULT_STATE.available);
    setNumResources(DEFAULT_STATE.numResources);
    setRequestPid('P1');
    setRequestVec([1, 0, 2]);
    resetPlayback();
  };

  const handleRequestVecChange = (index, value) => {
    setRequestVec((prev) =>
      prev.map((v, i) => (i === index ? Math.max(0, parseInt(value, 10) || 0) : v))
    );
    resetPlayback();
  };

  const handleRequestPidChange = (pid) => {
    setRequestPid(pid);
    resetPlayback();
  };

  const handlePlayToggle = () => {
    if (totalSteps === 0) return;
    if (!playing && clampedStep >= totalSteps) {
      setCurrentStep(0);
      setPlaying(true);
      return;
    }
    setPlaying(!playing);
  };

  const handleStepForward = () => {
    setPlaying(false);
    setCurrentStep((c) => Math.min(c + 1, totalSteps));
  };

  const handleStepBack = () => {
    setPlaying(false);
    setCurrentStep((c) => Math.max(c - 1, 0));
  };

  const isPlaying = playing && clampedStep < totalSteps;

  // Derived views for visualizers.
  const safetyForViz =
    result?.kind === 'safety'
      ? result.safety
      : result?.kind === 'request'
        ? result.request.safetyResult || null
        : null;

  return (
    <div className="app">
      <Header />

      <main className="main-grid">
        <section className="panel panel--controls">
          <Controls
            modeKey={mode}
            onModeChange={handleModeChange}
            onAddProcess={handleAddProcess}
            onReset={handleReset}
            canAdd={processes.length < 8}
          />

          <ResourceInputs
            numResources={numResources}
            onNumResourcesChange={handleNumResourcesChange}
            available={available}
            onAvailableChange={handleAvailableChange}
          />

          <ProcessTable
            processes={coloredProcesses}
            numResources={numResources}
            onRemove={handleRemoveProcess}
            onUpdateVec={handleUpdateProcessVec}
          />

          {mode === 'request' && (
            <RequestForm
              processes={coloredProcesses}
              numResources={numResources}
              requestPid={requestPid}
              requestVec={requestVec}
              onPidChange={handleRequestPidChange}
              onVecChange={handleRequestVecChange}
            />
          )}
        </section>

        <section className="panel panel--viz">
          <div className="viz-header">
            <div>
              <h2 className="viz-title">{modeMeta.fullName}</h2>
              <p className="viz-sub">{modeMeta.description}</p>
            </div>
            <div className="playback">
              <button
                className="btn-ghost btn-step"
                onClick={handleStepBack}
                disabled={currentStep === 0}
                aria-label="Step back"
              >
                ◀
              </button>
              <button
                className="btn-play"
                onClick={handlePlayToggle}
                disabled={totalSteps === 0}
              >
                {isPlaying ? '❚❚ Pause' : '▶ Play'}
              </button>
              <button
                className="btn-ghost btn-step"
                onClick={handleStepForward}
                disabled={currentStep >= totalSteps}
                aria-label="Step forward"
              >
                ▶
              </button>
              <button
                className="btn-ghost"
                onClick={() => {
                  setCurrentStep(0);
                  setPlaying(false);
                }}
              >
                ↺ Restart
              </button>
              <div className="time-display">
                step <span>{currentStep}</span> / {totalSteps}
              </div>
            </div>
          </div>

          {!validation.valid && (
            <div className="warning">
              <strong>Invalid state:</strong> {validation.reason}
            </div>
          )}

          {/* REQUEST mode: show the 4-phase request trace ABOVE the safety viz */}
          {result?.kind === 'request' && (
            <RequestTrace
              trace={result.request.trace}
              accepted={result.request.accepted}
              reason={result.request.reason}
              currentStep={currentStep}
            />
          )}

          {/* Safety visualizer (reused by both modes — request mode shows the
              nested safety run after step 3 of the request trace) */}
          {safetyForViz && (
            <>
              <ExecutionOrder
                safety={safetyForViz}
                processes={coloredProcesses}
                currentStep={
                  result.kind === 'safety'
                    ? currentStep
                    : Math.max(0, currentStep - 3)
                }
              />

              <WorkPanel
                safety={safetyForViz}
                numResources={numResources}
                currentStep={
                  result.kind === 'safety'
                    ? currentStep
                    : Math.max(0, currentStep - 3)
                }
              />

              <StateFlow
                processes={coloredProcesses}
                safety={safetyForViz}
                currentStep={
                  result.kind === 'safety'
                    ? currentStep
                    : Math.max(0, currentStep - 3)
                }
              />

              <TraceLog
                safety={safetyForViz}
                processes={coloredProcesses}
                currentStep={
                  result.kind === 'safety'
                    ? currentStep
                    : Math.max(0, currentStep - 3)
                }
              />

              <ResultPanel
                safety={safetyForViz}
                processes={coloredProcesses}
                mode={result.kind}
                request={result.kind === 'request' ? result.request : null}
              />
            </>
          )}
        </section>
      </main>

      <footer className="footer">
        <span>banker algorithm visualizer</span>
        <span className="footer-dot">•</span>
        <span>built with react + vite</span>
      </footer>
    </div>
  );
}

// Resize a vector to length n, padding with 0s or truncating.
function resizeVec(vec, n) {
  if (vec.length === n) return vec;
  if (vec.length > n) return vec.slice(0, n);
  return [...vec, ...Array(n - vec.length).fill(0)];
}
