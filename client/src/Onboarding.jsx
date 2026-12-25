import { Link } from 'react-router-dom'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import GitBranch from 'lucide-react/dist/esm/icons/git-branch.js'

export function CreateLink({ deployment = false }) {
  return <Link className="primary cta" to={deployment ? '/deployments?new=1' : '/projects?new=1'}>
    <Plus/>{deployment ? 'New deployment' : 'Create project'}
  </Link>
}

export function Onboarding({ hasProject }) {
  return <section className="guide">
    <GitBranch/>
    <div><b>{hasProject ? 'Plan your first deployment' : 'Set up your first project'}</b>
      <p>{hasProject ? 'Choose a version and environment to open its manual checklist.' :
        'Set a default branch and environments, then plan a release.'}</p>
    </div>
    <Link to={hasProject ? '/deployments?new=1' : '/projects?new=1'}>{hasProject ? 'Plan release' : 'Get started'} →</Link>
  </section>
}
