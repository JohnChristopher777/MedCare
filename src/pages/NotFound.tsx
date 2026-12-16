import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Brand } from '../components/ui/Brand';

export const NotFound = () => <main className="medical-grid grid min-h-dvh place-items-center bg-background p-4"><div className="max-w-lg text-center"><Brand className="justify-center" /><p className="mt-10 text-sm font-bold uppercase tracking-[0.14em] text-primary">404</p><h1 className="mt-3 text-4xl font-bold">This page is not available</h1><p className="mt-4 text-text-secondary">The link may be outdated or you may not have access to this area.</p><Link to="/"><Button className="mt-7">Return home</Button></Link></div></main>;
