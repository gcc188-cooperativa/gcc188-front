import { Dinheiro } from "./index";
import { numero } from "./numero";

export type Fatia = { nome: string; valor: number; cor: string; op?: number };
export const COR = { l: "var(--l)", t: "var(--t)", d: "var(--d)" };

function CentroDonut({ centro, sub }: { centro: string; sub: string }) {
  return (
    <>
      <text
        x="21"
        y="21.5"
        textAnchor="middle"
        fontSize="4.6"
        fontWeight="600"
        style={{ fill: "var(--tx)" }}
      >
        {centro}
      </text>
      <text x="21" y="26" textAnchor="middle" fontSize="2.6" style={{ fill: "var(--mut)" }}>
        {sub}
      </text>
    </>
  );
}

function GraficoDonut({
  titulo,
  fatias,
  total,
  centro,
  sub,
}: {
  titulo: string;
  fatias: Fatia[];
  total: number;
  centro: string;
  sub: string;
}) {
  let off = 25;
  return (
    <svg
      viewBox="0 0 42 42"
      role="img"
      aria-label={`${titulo}: ${fatias.map((f) => `${f.nome} ${numero(f.valor)}`).join(", ")}`}
    >
      <circle
        cx="21"
        cy="21"
        r="15.9155"
        fill="none"
        style={{ stroke: "var(--bd)" }}
        strokeWidth="5"
      />
      {fatias.map((f) => {
        const k = (numero(f.valor) / total) * 100,
          o = off;
        off -= k;
        return (
          <circle
            key={f.nome}
            cx="21"
            cy="21"
            r="15.9155"
            fill="none"
            style={{ stroke: f.cor }}
            strokeOpacity={f.op ?? 1}
            strokeWidth="5"
            strokeDasharray={`${k} ${100 - k}`}
            strokeDashoffset={o}
          />
        );
      })}
      <CentroDonut centro={centro} sub={sub} />
    </svg>
  );
}

function LegendaDonut({ fatias, total }: { fatias: Fatia[]; total: number }) {
  return (
    <ul className="lg">
      {fatias.map((f) => (
        <li key={f.nome}>
          <i style={{ background: f.cor, opacity: f.op ?? 1 }} />
          {f.nome}
          <br />
          <b>
            <Dinheiro v={f.valor} />
          </b>{" "}
          <span>{Math.round((numero(f.valor) / total) * 100)}%</span>
        </li>
      ))}
    </ul>
  );
}

/** Rosca do protótipo: texto central, legenda com valor e percentual. */
export function Donut({
  titulo,
  fatias,
  centro,
  sub,
}: {
  titulo: string;
  fatias: Fatia[];
  centro: string;
  sub: string;
}) {
  const total = fatias.reduce((s, f) => s + numero(f.valor), 0) || 1;
  return (
    <div className="card">
      <h3>{titulo}</h3>
      <div className="dn">
        <GraficoDonut titulo={titulo} fatias={fatias} total={total} centro={centro} sub={sub} />
        <LegendaDonut fatias={fatias} total={total} />
      </div>
    </div>
  );
}
