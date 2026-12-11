import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import Icon from '../components/layout/Icon.jsx';
import Reveal from '../components/layout/Reveal.jsx';
import ProjectLinks from '../components/project/ProjectLinks.jsx';
import CopyProjectLink from '../components/project/CopyProjectLink.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import projects from '../data/projects.json';
import ProjectIcon from '../components/project/ProjectIcon.jsx';
import { formatReleaseDate } from '../lib/projects.js';

/** Label for the back button, based on where the visitor came from. */
function backLabel(path) {
  if (path.startsWith('/skills')) return 'Back to Skills';
  if (path.startsWith('/projects')) return 'Back to Projects';
  if (path === '/') return 'Back to Home';
  return 'Back to Projects';
}

export default function ProjectDetail() {
  const { id } = useParams();
  const location = useLocation();
  const project = projects.find((p) => p.id === id);

  useDocumentTitle(project?.title);

  // Deep links to a removed project fall back to the full list, as before.
  if (!project) return <Navigate to="/projects" replace />;

  const backTo = location.state?.from ?? '/projects';
  const links = [...(project.links ?? [])].sort((a, b) => (b.type === 'live') - (a.type === 'live'));

  const meta = [
    ['Tag', project.tag],
    ['Language', project.language],
    ['Release Date', formatReleaseDate(project.release_date)],
  ].filter(([, value]) => Boolean(value));

  return (
    <Reveal as="section" className="container project-detail-page page-fade-in">
      <Link to={backTo} className="glass-btn btn-pill project-detail-back">
        <Icon name="arrow-left" size={16} />
        <span>{backLabel(backTo)}</span>
      </Link>

      <header className="project-detail-header">
        <div className="project-detail-title-row">
          <div className="project-detail-icon" aria-hidden="true">
            <ProjectIcon project={project} />
          </div>
          <h1 className="project-detail-title">{project.title}</h1>
        </div>

        {meta.length ? (
          <dl className="project-detail-meta" aria-label="Project details">
            {meta.map(([label, value]) => (
              <div key={label} className="project-detail-meta-item">
                <dt className="project-detail-meta-label">{label}</dt>
                <dd className="project-detail-meta-value">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </header>

      <div className="project-detail-body">
        <p>{project.description_long || project.description_short}</p>
      </div>

      <ProjectLinks
        links={links}
        projectType={project.type}
        projectTitle={project.title}
        className="project-actions"
      >
        <CopyProjectLink key={project.id} projectId={project.id} />
      </ProjectLinks>
    </Reveal>
  );
}

