import { t } from '../engine.js';

export default function WorkspaceCaption({ textKey, vars }) {
  return <p className="workspace-caption">{t(textKey, vars)}</p>;
}
