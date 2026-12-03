import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function SoundToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  const label = enabled ? 'Couper les effets sonores' : 'Activer les effets sonores';
  return <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="sound-toggle" onClick={onToggle} aria-label={label} aria-pressed={enabled}>{enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}</Button></TooltipTrigger><TooltipContent>{label}</TooltipContent></Tooltip></TooltipProvider>;
}

export function ClickImpact() {
  return <div className="click-impact" aria-hidden="true"><i className="impact-slash" /><i className="impact-slash impact-cross" /><span className="impact-spark spark-one" /><span className="impact-spark spark-two" /><span className="impact-spark spark-three" /><span className="impact-spark spark-four" /></div>;
}