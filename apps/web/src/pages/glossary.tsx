import { useRoute } from '../router.ts';
import { GlossaryHome } from './glossary/home.tsx';
import { Terms } from './glossary/terms-page.tsx';
import './common/cards.css';
import './glossary/glossary.css';

/** glossary = the overview, glossary/terms = the list. */
export default function Glossary() { return useRoute().id === 'terms' ? <Terms /> : <GlossaryHome />; }
