import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
export default function NotFound(){return <div className="not-found"><div className="eyebrow">WELL, THIS IS AWKWARD / 404</div><h1>Nothing<br/>to <em>see here.</em></h1><p>This page took a little detour. Let’s get you back to the good stuff.</p><Link className="button-dark" to="/"><ArrowLeft size={16}/> Back to NexaStore</Link></div>}
