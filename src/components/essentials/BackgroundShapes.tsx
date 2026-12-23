const SHAPES = ["", " es-bg-cookie", " es-bg-burst"];

export default function BackgroundShapes() {
  return SHAPES.map((shape) => (
    <svg key={shape} className={`es-bg-flower${shape}`} viewBox="-2 -2 204 204" fill="none" aria-hidden="true">
      <path stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </svg>
  ));
}
