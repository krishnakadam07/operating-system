// Final result of the algorithm run. Big safe/unsafe banner +
// a handful of summary stats.

export default function ResultPanel({ safety, processes, mode, request }) {
  const safe = safety.safe;
  const totalIter = safety.steps.length;
  const numProcesses = processes.length;

  // Count actual "work" iterations (excluding the terminating one)
  const workIter = safety.steps.filter((s) => s.picked).length;

  return (
    <div className="result">
      <div className="result-label">
        <span className="section-num">09</span>
        <span>Result</span>
      </div>

      <div
        className={`result-banner ${
          safe ? 'result-banner--safe' : 'result-banner--unsafe'
        }`}
      >
        <div className="result-title-row">
          <div
            className={`result-mark ${
              safe ? 'result-mark--safe' : 'result-mark--unsafe'
            }`}
          >
            {safe ? '✓' : '✗'}
          </div>
          <div>
            <h3
              className={`result-title ${
                safe ? 'result-title--safe' : 'result-title--unsafe'
              }`}
            >
              {mode === 'request'
                ? request?.accepted
                  ? 'REQUEST GRANTED'
                  : 'REQUEST DENIED'
                : safe
                  ? 'SYSTEM IS IN A SAFE STATE'
                  : 'SYSTEM IS IN AN UNSAFE STATE'}
            </h3>
            <p className="result-sub">
              {mode === 'request'
                ? request?.reason
                : safe
                  ? `A safe sequence was found — deadlock avoided.`
                  : `No safe sequence exists — granting requests here risks deadlock.`}
            </p>
          </div>
        </div>
      </div>

      <div className="result-stats">
        <div className="stat-card">
          <div className="stat-label">Safe sequence</div>
          <div className="stat-value" style={{ fontSize: safe ? '1rem' : '1.5rem' }}>
            {safe ? safety.sequence.join(' → ') : '—'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Iterations</div>
          <div className="stat-value">{workIter} / {totalIter}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">
            {safe ? 'Processes completed' : 'Deadlocked'}
          </div>
          <div className="stat-value">
            {safe
              ? `${numProcesses} / ${numProcesses}`
              : `${(safety.deadlocked || []).length} / ${numProcesses}`}
          </div>
        </div>
      </div>
    </div>
  );
}
