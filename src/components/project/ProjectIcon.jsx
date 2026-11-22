import folder from '../../assets/icons/phosphor/folder-fill.svg';
import gear from '../../assets/icons/phosphor/gear-fill.svg';
import runner from '../../assets/icons/phosphor/person-simple-run-fill.svg';
import brain from '../../assets/icons/phosphor/brain-fill.svg';
import crown from '../../assets/icons/phosphor/crown-fill.svg';
import newspaper from '../../assets/icons/phosphor/newspaper-fill.svg';
import drop from '../../assets/icons/phosphor/drop-fill.svg';
import wallet from '../../assets/icons/phosphor/wallet-fill.svg';
import { projectIcon } from '../../lib/projects.js';

const icons = { folder, gear, 'person-simple-run': runner, brain, crown, newspaper, drop, wallet };

/** Local Phosphor SVG masks inherit the surrounding theme's text color. */
export default function ProjectIcon({ project }) {
  const asset = icons[projectIcon(project)] ?? folder;

  return (
    <span
      className="project-icon"
      aria-hidden="true"
      style={{ '--project-icon-url': `url("${asset}")` }}
    />
  );
}
