// Process states across the safety run:
//   PENDING  — not yet finished (still waiting)
//   CHECKING — being considered in this iteration
//   FINISHED — already added to safe sequence
//   DEADLOCK — unsafe state and this process can never finish

const STATE_CONFIG = {
  pending:  { label: 'PENDING',  color: '#3b82f6' },
  checking: { label: 'CHECKING', color: '#f59e0b' },
  finished: { label: 'FINISHED', color: '#10b981' },
  deadlock: { label: 'DEADLOCK', color: '#ef4444' },
};

function stateAtStep(p, safety, currentStep) {
  if (currentStep === 0) return 'pending';

  const idx = Math.min(currentStep - 1, safety.steps.length - 1);
  const step = safety.steps[idx];

  // Already finished before this step?
  if (step.finishBefore[p.id]) return 'finished';

  // The process picked at this step becomes finished
  if (step.picked === p.id) return 'finished';

  // If this is the final step and state is unsafe — this proc is deadlocked
  if (step.done && !safety.safe) {
    const unfinished = (safety.deadlocked || []).includes(p.id);
    if (unfinished) return 'deadlock';
  }

  // Currently being considered: pending (or "checking" if active at playhead)
  if (currentStep === idx + 1) {
    const c = step.considered.find((x) => x.pid === p.id);
    if (c) return 'checking';
  }

  return 'pending';
}

export default function StateFlow({ processes, safety, currentStep }) {
  if (processes.length === 0) return null;

  const states = processes.map((p) => ({
    ...p,
    state: stateAtStep(p, safety, currentStep),
  }));

  const nodes = ['pending', 'checking', 'finished', 'deadlock'];

  return (
    <div className="state-flow">
      <div className="state-flow-label">
        <span className="section-num">07</span>
        <span>Process States (step {currentStep} / {safety.steps.length})</span>
      </div>

      <div className="state-diagram">
        {nodes.map((s, i, arr) => (
          <div key={s} className="state-step">
            <div
              className="state-node"
              style={{
                borderColor: STATE_CONFIG[s].color,
                color: STATE_CONFIG[s].color,
              }}
            >
              <div className="state-node-label">{STATE_CONFIG[s].label}</div>
              <div className="state-node-count">
                {states.filter((p) => p.state === s).length}
              </div>
            </div>
            {i < arr.length - 1 && (
              <svg
                className="state-arrow"
                viewBox="0 0 40 12"
                preserveAspectRatio="none"
              >
                <line
                  x1="0"
                  y1="6"
                  x2="34"
                  y2="6"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <polygon points="34,2 40,6 34,10" fill="currentColor" />
              </svg>
            )}
          </div>
        ))}
      </div>

      <div className="state-chips">
        {states.map((p) => (
          <div key={p.id} className="state-chip">
            <span className="chip-dot" style={{ background: p.color }} />
            <span className="chip-id">{p.id}</span>
            <span
              className="chip-state"
              style={{ color: STATE_CONFIG[p.state].color }}
            >
              {STATE_CONFIG[p.state].label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
