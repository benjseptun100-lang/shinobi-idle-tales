import { auth, defineMcp } from '@lovable.dev/mcp-js';
import getMyProgress from './tools/get-my-progress';
import getMyGuild from './tools/get-my-guild';

const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? 'project-ref-unset';

export default defineMcp({
  name: 'shinobi-idle-tales',
  title: 'Shinobi Idle Tales',
  version: '0.1.0',
  instructions: 'Outils de Shinobi - Idle Chronicles : consulter la progression sauvegardée et la guilde du joueur connecté.',
  auth: auth.oauth.issuer({ issuer: `https://${projectRef}.supabase.co/auth/v1`, acceptedAudiences: 'authenticated' }),
  tools: [getMyProgress, getMyGuild],
});
