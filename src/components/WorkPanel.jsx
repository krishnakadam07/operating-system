// Shows the Work vector at the current playhead position.
// Left column: Work BEFORE this iteration (inherited from previous step).
// Right column: Work AFTER this iteration (if a process was picked,
// its Allocation is released back — cells that changed are highlighted).

export default function WorkPanel({ safety, numResources, currentStep }) {
  // currentStep = 0 means "nothing has happened yet" — show the initial Work
  // which is the first step's workBefore (== the system Available vector).
  let workBefore;
  let workAfter;
  let picked = null;

  if (safety.steps.length === 0) {
    workBefore = Array(numResources).fill(0);
    workAfter = Array(numResources).fill(0);
  } else if (currentStep === 0) {
    workBefore = safety.steps[0].workBefore;
    workAfter = safety.steps[0].workBefore;
  } else {
    const idx = Math.min(currentStep - 1, safety.steps.length - 1);
    const step = safety.steps[idx];
    workBefore = step.workBefore;
    workAfter = step.workAfter;
    picked = step.picked;
  }

  const changed = (i) => workAfter[i] !== workBefore[i];

  return (
    <div className="work-panel">
      <div className="exec-label">
        <span className="section-num">06</span>
        <span>Work Vector</span>
      </div>

      <div className="work-box">
        <div className="work-col">
          <span className="work-col-label">Before iteration</span>
          <div className="work-vec">
            {workBefore.map((v, i) => (
              <div key={i} className="work-cell">
                <div className="work-cell-head">R{i}</div>
                <div className="work-cell-val">{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="work-col">
          <span className="work-col-label">
            After iteration{' '}
            {picked && (
              <span style={{ color: 'var(--success)' }}>
                (released {picked}'s allocation)
              </span>
            )}
          </span>
          <div className="work-vec">
            {workAfter.map((v, i) => (
              <div
                key={i}
                className={`work-cell ${changed(i) ? 'work-cell--delta' : ''}`}
              >
                <div className="work-cell-head">R{i}</div>
                <div className="work-cell-val">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
