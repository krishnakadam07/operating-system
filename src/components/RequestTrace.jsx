// Visualises the 4-step Resource-Request Algorithm:
//   1. Request ≤ Need     — else: process lied about its max
//   2. Request ≤ Available — else: must wait
//   3. Tentative grant
//   4. Safety check on new state

function vec(v) {
  if (!v) return '—';
  return `[${v.join(', ')}]`;
}

export default function RequestTrace({ trace, accepted, reason, currentStep }) {
  return (
    <div className="req-trace">
      <div className="exec-label">
        <span className="section-num">04</span>
        <span>Request Procedure</span>
      </div>

      <div className="req-steps">
        {trace.map((t, i) => {
          const isActive = currentStep === i + 1;
          const isPast = currentStep > i + 1;

          let cls = 'req-step-card';
          if (isActive) cls += ' req-step-card--active';
          else if (isPast) cls += ' req-step-card--past';

          if (t.step <= 2) {
            cls += t.ok ? ' req-step-card--ok' : ' req-step-card--fail';
          } else if (t.step === 4) {
            cls += t.safe ? ' req-step-card--ok' : ' req-step-card--fail';
          } else if (t.step === 3) {
            cls += ' req-step-card--ok';
          }

          return (
            <div key={i} className={cls}>
              <div className="req-step-head">
                <span className="req-step-num">step {t.step}</span>
                <span>{t.title}</span>
                {t.step <= 2 && (
                  <span
                    className={`req-verdict ${
                      t.ok ? 'req-verdict--ok' : 'req-verdict--bad'
                    }`}
                  >
                    {t.ok ? 'PASS' : 'FAIL'}
                  </span>
                )}
                {t.step === 4 && (
                  <span
                    className={`req-verdict ${
                      t.safe ? 'req-verdict--ok' : 'req-verdict--bad'
                    }`}
                  >
                    {t.safe ? 'SAFE' : 'UNSAFE'}
                  </span>
                )}
              </div>

              <div className="req-step-vecs">
                {t.step === 1 && (
                  <>
                    <div className="req-vec-row">
                      <span className="req-vec-label">Request:</span>
                      <span className="req-vec-val">{vec(t.request)}</span>
                    </div>
                    <div className="req-vec-row">
                      <span className="req-vec-label">Need({t.pid}):</span>
                      <span className={`req-vec-val ${t.ok ? 'req-vec-val--ok' : 'req-vec-val--bad'}`}>
                        {vec(t.need)}
                      </span>
                    </div>
                  </>
                )}

                {t.step === 2 && (
                  <>
                    <div className="req-vec-row">
                      <span className="req-vec-label">Request:</span>
                      <span className="req-vec-val">{vec(t.request)}</span>
                    </div>
                    <div className="req-vec-row">
                      <span className="req-vec-label">Available:</span>
                      <span className={`req-vec-val ${t.ok ? 'req-vec-val--ok' : 'req-vec-val--bad'}`}>
                        {vec(t.available)}
                      </span>
                    </div>
                  </>
                )}

                {t.step === 3 && (
                  <>
                    <div className="req-vec-row">
                      <span className="req-vec-label">Available:</span>
                      <span className="req-vec-val">
                        {vec(t.before?.available)} → {vec(t.after?.available)}
                      </span>
                    </div>
                    <div className="req-vec-row">
                      <span className="req-vec-label">Alloc({t.pid}):</span>
                      <span className="req-vec-val">
                        {vec(t.before?.alloc)} → {vec(t.after?.alloc)}
                      </span>
                    </div>
                    <div className="req-vec-row">
                      <span className="req-vec-label">Need({t.pid}):</span>
                      <span className="req-vec-val">
                        {vec(t.before?.need)} → {vec(t.after?.need)}
                      </span>
                    </div>
                  </>
                )}

                {t.step === 4 && (
                  <>
                    <div className="req-vec-row">
                      <span className="req-vec-label">Safe seq:</span>
                      <span className={`req-vec-val ${t.safe ? 'req-vec-val--ok' : 'req-vec-val--bad'}`}>
                        {t.safe ? t.sequence.join(' → ') : `unreachable — ${t.deadlocked?.join(', ')} stuck`}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="req-step-note">{t.note}</div>
            </div>
          );
        })}
      </div>

      {/* Overall verdict summary */}
      <div
        className={`result-banner ${
          accepted ? 'result-banner--safe' : 'result-banner--unsafe'
        }`}
      >
        <div className="result-title-row">
          <div className={`result-mark ${accepted ? 'result-mark--safe' : 'result-mark--unsafe'}`}>
            {accepted ? '✓' : '✗'}
          </div>
          <div>
            <h3 className={`result-title ${accepted ? 'result-title--safe' : 'result-title--unsafe'}`}>
              {accepted ? 'REQUEST GRANTED' : 'REQUEST DENIED'}
            </h3>
            <p className="result-sub">{reason}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
