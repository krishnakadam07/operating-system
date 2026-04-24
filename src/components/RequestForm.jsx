export default function RequestForm({
  processes,
  numResources,
  requestPid,
  requestVec,
  onPidChange,
  onVecChange,
}) {
  return (
    <>
      <div className="section-label">
        <span className="section-num">05</span>
        <span>Request</span>
      </div>

      <div className="request-form">
        <div className="req-row">
          <span className="req-label">Process</span>
          <select
            className="res-select"
            value={requestPid}
            onChange={(e) => onPidChange(e.target.value)}
          >
            {processes.map((p) => (
              <option key={p.id} value={p.id}>{p.id}</option>
            ))}
          </select>
          <span className="req-syntax">requests</span>
        </div>

        <div
          className="res-vec"
          style={{ gridTemplateColumns: `repeat(${numResources}, 1fr)` }}
        >
          {requestVec.map((v, i) => (
            <div key={i} className="res-vec-cell">
              <span className="res-vec-label">R{i}</span>
              <input
                type="number"
                min="0"
                className="res-vec-input"
                value={v}
                onChange={(e) => onVecChange(i, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
