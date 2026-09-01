import { modelText } from './modelText.js';

export default function GroupTable({ spec }) {
  const config = spec || {};

  return (
    <table className="cave-table">
      <tbody>
        {(config.rows || []).map((row, index) => (
          <tr key={`${row.labelKey}-${index}`}>
            <th>{modelText(row.labelKey)}</th>
            <td>{modelText(row.valueKey || row.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
