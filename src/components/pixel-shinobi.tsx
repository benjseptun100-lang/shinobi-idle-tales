export function PixelShinobi({ rival = false, back = false }: { rival?: boolean; back?: boolean }) {
  return <svg className={`pixel-shinobi ${rival ? 'pixel-rival' : 'pixel-hero'}`} viewBox="0 0 32 40" role="img" aria-label={rival ? 'Rival du dojo en pixel art' : 'Shinobi en pixel art'} shapeRendering="crispEdges">
    <path className="sprite-outline" d="M10 2h13v3h3v13h-3v4h4v10h-4v7h-8v-5h-4v5H5v-9h3V20H5v-7h3V5h2z" />
    <path className="sprite-hair" d="M10 3h12v3h3v7H8V7h2z" />
    <path className="sprite-skin" d="M9 11h15v7h-3v3h-9v-3H9zM6 24h4v7H6zm18-1h3v6h-3z" />
    <path className="sprite-band" d="M8 9h17v4H8z" /><path className="sprite-metal" d="M14 9h7v4h-7z" />
    {!back && <path className="sprite-outline" d="M11 14h3v2h-3zm9 0h3v2h-3z" />}
    <path className="sprite-outfit" d="M11 21h12v10H9v-7h2zM9 32h5v5H8v-5zm9 0h5v5h-5z" />
    <path className="sprite-band" d="M10 20h14v3H10zM7 37h8v2H7zm10 0h8v2h-8z" /><path className="sprite-metal" d="M15 24h3v6h-3z" />
  </svg>;
}