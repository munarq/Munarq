export interface DrawingProjectInput {
  slug: string;
  title: string;
  area: string;
  span?: string;
  crujia?: string;
  height?: string;
  levels?: string;
  datum?: string;
  system?: string;
}

export function PlanBlueprintSVG({
  project,
  crujia = "6.80 m",
}: {
  project: DrawingProjectInput;
  crujia?: string;
}) {
  const isPavilion = project.slug === "pabellon-mineral";
  const isGreenhouse = project.slug === "invernadero-urbano";

  return (
    <svg
      viewBox="0 0 600 400"
      className="w-full h-auto text-onyx dark:text-concrete"
      role="img"
      aria-label={`Planta arquitectónica esquemática de ${project.title}`}
    >
      <defs>
        <pattern id={`plan-grid-${project.slug}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeWidth="0.5"
          />
        </pattern>
      </defs>
      <rect x="0" y="0" width="600" height="400" fill={`url(#plan-grid-${project.slug})`} />

      <rect
        x="80"
        y="60"
        width="440"
        height="280"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {isPavilion ? (
        <>
          <line x1="80" y1="160" x2="520" y2="160" stroke="currentColor" strokeWidth="1" strokeDasharray="4,4" />
          {[140, 220, 300, 380, 460].map((cx) => (
            <rect key={cx} x={cx - 4} y={156} width="8" height="8" fill="currentColor" />
          ))}
          <line x1="360" y1="60" x2="360" y2="340" stroke="currentColor" strokeWidth="1" />
        </>
      ) : isGreenhouse ? (
        <>
          {[190, 300, 410].map((vx) => (
            <line key={vx} x1={vx} y1="60" x2={vx} y2="340" stroke="currentColor" strokeWidth="0.8" />
          ))}
          <rect
            x="140"
            y="120"
            width="320"
            height="160"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="3,3"
          />
        </>
      ) : (
        <>
          <line x1="80" y1="200" x2="300" y2="200" stroke="currentColor" strokeWidth="1" />
          <line x1="300" y1="60" x2="300" y2="340" stroke="currentColor" strokeWidth="1" />
          <line x1="300" y1="260" x2="520" y2="260" stroke="currentColor" strokeWidth="1" />
          <line
            x1="295"
            y1="200"
            x2="305"
            y2="200"
            className="stroke-pure dark:stroke-dark-surface"
            strokeWidth="2.5"
          />
          <path
            d="M 295 200 Q 295 185 305 185"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.5"
            strokeDasharray="2,2"
          />
        </>
      )}

      {/* Cota superior */}
      <line x1="80" y1="42" x2="520" y2="42" stroke="currentColor" strokeWidth="0.5" />
      <line x1="80" y1="38" x2="80" y2="46" stroke="currentColor" strokeWidth="0.5" />
      <line x1="520" y1="38" x2="520" y2="46" stroke="currentColor" strokeWidth="0.5" />
      <text x="300" y="36" textAnchor="middle" fontSize="9" fontFamily="Space Mono, monospace" fill="currentColor">
        {project.area}
      </text>

      {/* Cota lateral */}
      <line x1="58" y1="60" x2="58" y2="340" stroke="currentColor" strokeWidth="0.5" />
      <line x1="54" y1="60" x2="62" y2="60" stroke="currentColor" strokeWidth="0.5" />
      <line x1="54" y1="340" x2="62" y2="340" stroke="currentColor" strokeWidth="0.5" />
      <text
        x="46"
        y="200"
        textAnchor="middle"
        fontSize="9"
        fontFamily="Space Mono, monospace"
        fill="currentColor"
        transform="rotate(-90 46 200)"
      >
        {project.span ? project.span.split(" EN ")[0] : "14.20 m"}
      </text>

      {/* Cota interior crujía */}
      <line x1="80" y1="360" x2="300" y2="360" className="stroke-moss dark:stroke-moss-bright" strokeWidth="0.75" />
      <line x1="80" y1="356" x2="80" y2="364" className="stroke-moss dark:stroke-moss-bright" strokeWidth="0.75" />
      <line x1="300" y1="356" x2="300" y2="364" className="stroke-moss dark:stroke-moss-bright" strokeWidth="0.75" />
      <text
        x="190"
        y="372"
        textAnchor="middle"
        fontSize="9"
        fontFamily="Space Mono, monospace"
        className="fill-moss dark:fill-moss-bright"
      >
        CRUJÍA {crujia}
      </text>

      {/* Norte */}
      <g transform="translate(555, 40)">
        <line x1="0" y1="14" x2="0" y2="-6" stroke="currentColor" strokeWidth="0.8" />
        <polygon points="0,-8 -4,-2 4,-2" fill="currentColor" />
        <text x="0" y="26" textAnchor="middle" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor">
          N
        </text>
      </g>

      {/* Escala */}
      <g transform="translate(80, 384)">
        <line x1="0" y1="0" x2="80" y2="0" stroke="currentColor" strokeWidth="0.5" />
        <line x1="0" y1="-3" x2="0" y2="3" stroke="currentColor" strokeWidth="0.5" />
        <line x1="40" y1="-3" x2="40" y2="3" stroke="currentColor" strokeWidth="0.5" />
        <line x1="80" y1="-3" x2="80" y2="3" stroke="currentColor" strokeWidth="0.5" />
        <text x="0" y="12" fontSize="7" fontFamily="Space Mono, monospace" fill="currentColor">
          0
        </text>
        <text x="80" y="12" fontSize="7" fontFamily="Space Mono, monospace" fill="currentColor" textAnchor="end">
          10 m
        </text>
      </g>
    </svg>
  );
}

export function SectionElevationSVG({ project }: { project: DrawingProjectInput }) {
  const heightLabel = project.height || "4.20 m";
  const levelsCount = Number.parseInt(project.levels || "2", 10) || 2;
  const isPavilion = project.slug === "pabellon-mineral";

  return (
    <svg
      viewBox="0 0 600 400"
      className="w-full h-auto text-onyx dark:text-concrete"
      role="img"
      aria-label={`Corte esquemático longitudinal de ${project.title}`}
    >
      <defs>
        <pattern id={`sec-grid-${project.slug}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.07" strokeWidth="0.5" />
        </pattern>
        <pattern id={`earth-hatch-${project.slug}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="600" height="400" fill={`url(#sec-grid-${project.slug})`} />

      {/* Estrato de terreno / ladera */}
      <path
        d={isPavilion ? "M 40 310 L 560 310 L 560 360 L 40 360 Z" : "M 40 270 L 210 270 L 250 310 L 560 310 L 560 360 L 40 360 Z"}
        fill={`url(#earth-hatch-${project.slug})`}
        stroke="currentColor"
        strokeWidth="1"
      />

      {/* Volumen mineral & cubierta */}
      <rect x="130" y={levelsCount > 1 ? 130 : 185} width="340" height={levelsCount > 1 ? 180 : 125} fill="none" stroke="currentColor" strokeWidth="1.6" />
      {/* Losa cubierta con manto bioclimático */}
      <rect
        x="110"
        y={levelsCount > 1 ? 116 : 171}
        width="380"
        height="14"
        fill="none"
        className="stroke-moss dark:stroke-moss-bright"
        strokeWidth="1.4"
      />
      {levelsCount > 1 && (
        <line x1="130" y1="220" x2="470" y2="220" stroke="currentColor" strokeWidth="1" />
      )}

      {/* Núcleos / pilares */}
      <line x1="240" y1={levelsCount > 1 ? 130 : 185} x2="240" y2="310" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3,3" />
      <line x1="360" y1={levelsCount > 1 ? 130 : 185} x2="360" y2="310" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3,3" />

      {/* Cota altura libre */}
      <line x1="505" y1={levelsCount > 1 ? 130 : 185} x2="505" y2="310" className="stroke-moss dark:stroke-moss-bright" strokeWidth="0.75" />
      <line x1="500" y1={levelsCount > 1 ? 130 : 185} x2="510" y2={levelsCount > 1 ? 130 : 185} className="stroke-moss dark:stroke-moss-bright" strokeWidth="0.75" />
      <line x1="500" y1="310" x2="510" y2="310" className="stroke-moss dark:stroke-moss-bright" strokeWidth="0.75" />
      <text x="520" y="225" fontSize="9" fontFamily="Space Mono, monospace" className="fill-moss dark:fill-moss-bright">
        H {heightLabel}
      </text>

      {/* Flujo ventilación cruzada */}
      <path d="M 75 200 Q 220 185 380 198 T 520 175" fill="none" className="stroke-moss dark:stroke-moss-bright" strokeWidth="0.9" strokeDasharray="4,3" />
      <text x="80" y="160" fontSize="8" fontFamily="Space Mono, monospace" className="fill-moss dark:fill-moss-bright">
        VENTILACIÓN PASIVA & INERCIA TÉRMICA
      </text>

      <text x="130" y="382" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor">
        {project.datum ? project.datum.toUpperCase() : "NIVEL ±0.00 m"}
      </text>
    </svg>
  );
}

export function AxonometricDiagramSVG({ project }: { project: DrawingProjectInput }) {
  return (
    <svg
      viewBox="0 0 600 400"
      className="w-full h-auto text-onyx dark:text-concrete"
      role="img"
      aria-label={`Diagrama axonométrico estructural de ${project.title}`}
    >
      <defs>
        <pattern id={`axo-grid-${project.slug}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="600" height="400" fill={`url(#axo-grid-${project.slug})`} />

      {/* Estrato 01: Base / Cimentación */}
      <polygon points="300,340 460,260 300,180 140,260" fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
      <text x="470" y="264" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor">
        01 SUSTRATO MINERAL
      </text>

      {/* Estrato 02: Estructura portante */}
      <polygon points="300,260 460,180 300,100 140,180" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <line x1="300" y1="260" x2="300" y2="340" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3,3" />
      <line x1="140" y1="180" x2="140" y2="260" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3,3" />
      <line x1="460" y1="180" x2="460" y2="260" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3,3" />
      <text x="470" y="184" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor">
        02 SISTEMA PORTANTE
      </text>

      {/* Estrato 03: Cubierta / Envolvente vegetal */}
      <polygon
        points="300,175 460,95 300,15 140,95"
        fill="none"
        className="stroke-moss dark:stroke-moss-bright"
        strokeWidth="1.5"
      />
      <line x1="300" y1="15" x2="300" y2="100" className="stroke-moss dark:stroke-moss-bright" strokeWidth="0.7" strokeDasharray="2,3" />
      <text x="470" y="99" fontSize="8" fontFamily="Space Mono, monospace" className="fill-moss dark:fill-moss-bright">
        03 ENVOLVENTE BIOCLIMÁTICA
      </text>

      <text x="40" y="378" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor">
        SISTEMA: {(project.system || "Tectónica mixta").toUpperCase()}
      </text>
    </svg>
  );
}
