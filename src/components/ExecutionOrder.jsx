// Shows the safety algorithm's execution order as horizontal bars.
// One bar per iteration that picked a process, plus striped "deadlock" bars
// for unfinished processes (if state is unsafe).

export default function ExecutionOrder({ safety, processes, currentStep }) {
  const colorFor = (pid) => processes.find((p) => p.id === pid)?.color || '#666';

  // Build the visual entries: every step that picks a process, then one
  // deadlock entry per unfinished process if unsafe.
  const pickedSteps = safety.steps.filter((s) => s.picked);
  const entries = [
    ...pickedSteps.map((s, i) => ({
      kind: 'picked',
      pid: s.picked,
      stepIndex: safety.steps.indexOf(s),
      order: i + 1,
    })),
    ...(safety.safe
      ? []
      : (safety.deadlocked || []).map((pid) => ({
          kind: 'deadlock',
          pid,
          stepIndex: safety.steps.length - 1,
        }))),
  ];

  if (entries.length === 0) {
    return (
      <div className="exec-wrap">
        <div className="exec-label">
          <span className="section-num">05</span>
          <span>Execution Order</span>
        </div>
        <div className="warning">No steps computed yet — check your state.</div>
      </div>
    );
  }

  return (
    <div className="exec-wrap">
      <div className="exec-label">
        <span className="section-num">05</span>
        <span>Execution Order</span>
      </div>

      <div className="exec-bars">
        {entries.map((e, i) => {
          const reached = currentStep > e.stepIndex;
          const isActive = currentStep === e.stepIndex + 1; // step just played
          const isPast = currentStep > e.stepIndex + 1;

          const cls =
            e.kind === 'deadlock'
              ? 'exec-bar exec-bar--deadlock'
              : [
                  'exec-bar',
                  isActive ? 'exec-bar--active' : '',
                  isPast ? 'exec-bar--past' : '',
                  !reached ? 'exec-bar--future' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

          return (
            <div
              key={i}
              className={cls}
              style={{
                background:
                  e.kind === 'deadlock' ? undefined : colorFor(e.pid),
                animationDelay: `${i * 80}ms`,
              }}
              title={
                e.kind === 'deadlock'
                  ? `${e.pid} — cannot finish (deadlocked)`
                  : `${e.pid} — finishes at step ${e.order}`
              }
            >
              <span className="exec-bar-label">{e.pid}</span>
              <span className="exec-bar-step">
                {e.kind === 'deadlock' ? 'stuck' : `#${e.order}`}
              </span>
            </div>
          );
        })}
      </div>

      {/* Safe sequence readout */}
      {safety.safe && (
        <div className="safe-seq">
          <span className="safe-seq-label">Safe sequence</span>
          {safety.sequence.map((pid, i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <span className="safe-seq-item">{pid}</span>
              {i < safety.sequence.length - 1 && (
                <span className="safe-seq-arrow">→</span>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
