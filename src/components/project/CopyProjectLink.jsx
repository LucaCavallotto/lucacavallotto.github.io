import { useEffect, useRef, useState } from 'react';
import Icon from '../layout/Icon.jsx';

export default function CopyProjectLink({ projectId }) {
  const [status, setStatus] = useState('idle');
  const timeout = useRef(null);
  const pending = useRef(false);
  const mounted = useRef(false);
  const url = `https://lucacavallotto.github.io/#/project/${encodeURIComponent(projectId)}`;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timeout.current);
    };
  }, []);

  async function copyLink() {
    if (pending.current) return;
    pending.current = true;
    clearTimeout(timeout.current);
    try {
      await navigator.clipboard.writeText(url);
      if (!mounted.current) return;
      setStatus('copied');
      timeout.current = setTimeout(() => setStatus('idle'), 2500);
    } catch {
      if (mounted.current) setStatus('error');
    } finally {
      pending.current = false;
    }
  }

  return (
    <>
      <button type="button" className="carousel-link-ghost project-copy-link" onClick={copyLink}>
        <Icon name={status === 'copied' ? 'check' : 'copy'} size={16} />
        <span className="project-copy-label">
          <span className="project-copy-placeholder" aria-hidden="true">Copy project link</span>
          <span className="project-copy-text">{status === 'copied' ? 'Link copied' : 'Copy project link'}</span>
        </span>
      </button>
      <span className="visually-hidden" role="status">
        {status === 'copied' ? 'Project link copied to clipboard.' : ''}
      </span>
      {status === 'error' ? (
        <div className="project-copy-error">
          <p role="alert">Couldn’t copy the link. Select and copy it below.</p>
          <input
            className="glass-input"
            aria-label="Project link"
            readOnly
            value={url}
            onFocus={(event) => event.target.select()}
          />
        </div>
      ) : null}
    </>
  );
}
