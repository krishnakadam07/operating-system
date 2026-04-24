// Per-iteration trace log, matching how Banker's Algorithm is taught in
// OS textbooks. Each entry shows:
//   - the iteration number
//   - which process was picked (and its Need)
//   - what was considered this round (fits / doesn't fit)
//   - the Work vector before and after

function vec(v) {
  return `[${v.join(', ')}]`;
}

export default function TraceLog({ safety, processes, currentStep }) {
  const colorFor = (pid) => processes.find((p) => p.id === pid)?.color || '#666';

  return (
    <div className="trace">
      <div className="exec-label">
        <span className="section-num">08</span>
        <span>Iteration Trace</span>
      </div>

      <div className="trace-log">
        {safety.steps.map((step, i) => {
          const isActive = currentStep === i + 1;
          const isPast = currentStep > i + 1;
          const isFuture = currentStep < i + 1;

          let cls = 'trace-entry';
          if (isActive) cls += ' trace-entry--active';
          else if (isPast) cls += ' trace-entry--past';
          else if (isFuture) cls += '';

          if (step.done) {
            cls += safety.safe ? ' trace-entry--done' : ' trace-entry--unsafe';
          }

          return (
            <div key={i} className={cls}>
              <div className="trace-head">
                <span className="trace-iter">iter {step.iter}</span>

                {step.picked ? (
                  <span className="trace-pick">
                    <span
                      className="trace-pick-dot"
                      style={{ background: colorFor(step.picked) }}
                    />
                    picked <strong>{step.picked}</strong>
                  </span>
                ) : step.done ? (
                  safety.safe ? (
                    <span className="trace-val--good">
                      ✓ all processes finished — SAFE
                    </span>
                  ) : (
                    <span className="trace-val--bad">
                      ✗ no more fits — UNSAFE (deadlocked:{' '}
                      {safety.deadlocked?.join(', ')})
                    </span>
                  )
                ) : null}
              </div>

              <div className="trace-line">
                <span className="trace-key">Work:</span>
                <span className="trace-val">
                  {vec(step.workBefore)}
                  {step.picked && (
                    <>
                      {' '}→{' '}
                      <span className="trace-val--good">
                        {vec(step.workAfter)}
                      </span>
                    </>
                  )}
                </span>
              </div>

              {step.picked && (
                <div className="trace-line">
                  <span className="trace-key">Need({step.picked}):</span>
                  <span className="trace-val">
                    {vec(step.pickedNeed)} ≤ {vec(step.workBefore)} ✓
                  </span>
                </div>
              )}

              {step.picked && (
                <div className="trace-line">
                  <span className="trace-key">Release:</span>
                  <span className="trace-val">
                    Work += Alloc({step.picked}) = {vec(step.pickedAlloc)}
                  </span>
                </div>
              )}

              <div className="trace-considered">
                {step.considered.map((c, j) => (
                  <span
                    key={j}
                    className={`trace-c-chip ${
                      c.fits ? 'trace-c-chip--fits' : 'trace-c-chip--nope'
                    }`}
                    title={`Need(${c.pid}) = ${vec(c.need)}`}
                  >
                    {c.pid} {c.fits ? '✓' : '✗'}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
