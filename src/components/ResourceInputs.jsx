export default function ResourceInputs({
  numResources,
  onNumResourcesChange,
  available,
  onAvailableChange,
}) {
  return (
    <div className="res-inputs">
      <div className="section-label">
        <span className="section-num">03</span>
        <span>Resources</span>
      </div>

      <div className="res-top">
        <span className="res-label">Types</span>
        <select
          className="res-select"
          value={numResources}
          onChange={(e) => onNumResourcesChange(e.target.value)}
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>

      <div className="res-available-row">
        <span className="res-hint">Available</span>
        <div
          className="res-vec"
          style={{
            gridTemplateColumns: `repeat(${numResources}, 1fr)`,
          }}
        >
          {available.map((v, i) => (
            <div key={i} className="res-vec-cell">
              <span className="res-vec-label">R{i}</span>
              <input
                type="number"
                min="0"
                className="res-vec-input"
                value={v}
                onChange={(e) => onAvailableChange(i, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
