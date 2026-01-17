import React from "react";
import { ProcessedBatchDTO } from "../../models/processing/ProcessedBatchDTO";

export const ProcessingTable: React.FC<{
  batches: ProcessedBatchDTO[];
}> = ({ batches }) => {
  return (
    <div className="card">
      <h3>Batch-evi prerade</h3>

      {batches.length === 0 ? (
        <div className="empty-state">
          Nema batch-eva prerade.
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Parfem</th>
                <th>Bočice</th>
                <th>Zapremina</th>
                <th>Biljke</th>
              </tr>
            </thead>
            <tbody>
              {batches.map(b => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.perfumeType}</td>
                  <td>{b.bottleCount}</td>
                  <td>{b.bottleVolumeMl} ml</td>
                  <td>{b.plantsNeeded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
