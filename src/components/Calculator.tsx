// DeepSeek month calculator. Client island so the sliders use the shadcn/ui
// Base UI Slider primitive. It follows live vendor refreshes through the
// passlens:figures event the page script dispatches.
import { useEffect, useState } from "react";

import { Slider } from "@/components/ui/slider";
import type { Rates } from "@/lib/deepseek";

export interface CalcFigures {
  peak: Rates;
  off: Rates;
  vercelLimit: number;
  routerplusLimit: number;
  openkodoLimit: number;
}

type Axis = "input" | "cached" | "output";

const AXES: {
  key: Axis;
  label: string;
  max: number;
  step: number;
  tick: (v: number) => string;
}[] = [
  { key: "input", label: "Input", max: 400, step: 10, tick: (v) => v + "M" },
  {
    key: "cached",
    label: "Cached input",
    max: 3000,
    step: 50,
    tick: (v) => (v >= 1000 ? v / 1000 + "B" : v + "M"),
  },
  { key: "output", label: "Output", max: 200, step: 5, tick: (v) => v + "M" },
];

const usd = (n: number): string => "$" + n.toFixed(2);
const tokens = (n: number): string =>
  n >= 1000 ? (n % 1000 === 0 ? n / 1000 : (n / 1000).toFixed(1)) + "B" : n + "M";

export function Calculator({
  example,
  figures,
}: {
  example: Record<Axis, number>;
  figures: CalcFigures;
}) {
  const [vol, setVol] = useState<Record<Axis, number>>(example);
  const [fig, setFig] = useState(figures);

  useEffect(() => {
    const onFigures = (event: Event) => {
      const detail = (event as CustomEvent<CalcFigures>).detail;
      if (detail) setFig(detail);
    };
    window.addEventListener("passlens:figures", onFigures);
    return () => window.removeEventListener("passlens:figures", onFigures);
  }, []);

  const peakBill =
    fig.peak.input * vol.input + fig.peak.cached * vol.cached + fig.peak.output * vol.output;
  const offBill =
    fig.off.input * vol.input + fig.off.cached * vol.cached + fig.off.output * vol.output;

  const passes = [
    {
      id: "routerplus",
      label: "RouterPlus Pass",
      icon: "/assets/icons/routerplus.png",
      bill: peakBill,
      limit: fig.routerplusLimit,
    },
    {
      id: "vercel",
      label: "Vercel Token Pass",
      icon: "/assets/icons/vercel.svg",
      bill: offBill,
      limit: fig.vercelLimit,
    },
    {
      id: "openkodo",
      label: "OpenKodo Lite",
      icon: "/assets/icons/openkodo.svg",
      bill: peakBill,
      limit: fig.openkodoLimit,
      note: "Metered at DeepSeek list price, so off-peak hours stretch the same $40 to $80 of peak-rate usage.",
    },
  ];

  return (
    <div className="ui ui-panel calc">
      <div className="calc__head">
        <span className="calc__title">One month of DeepSeek V4.1 Flash 1214</span>
        <span className="calc__meta">Move the sliders to change the month</span>
      </div>

      <div className="calc__controls">
        {AXES.map((axis) => (
          <div className="calc__field" key={axis.key}>
            <div className="calc__top">
              <label className="calc__label" id={`calc-${axis.key}-label`}>
                {axis.label}
              </label>
              <output className="calc__out">
                <b>{tokens(vol[axis.key])}</b> tokens
              </output>
            </div>
            <Slider
              min={0}
              max={axis.max}
              step={axis.step}
              value={[vol[axis.key]]}
              thumbLabel={axis.label}
              onValueChange={(next) =>
                setVol((v) => ({ ...v, [axis.key]: Array.isArray(next) ? next[0] : next }))
              }
            />
            <div className="calc__ticks" aria-hidden="true">
              <span>0</span>
              <span>{axis.tick(axis.max / 2)}</span>
              <span>{axis.tick(axis.max)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="calc__results">
        <dl className="calc__direct">
          <dt>Direct API at peak rates</dt>
          <dd>{usd(peakBill)}</dd>
          <dt>Direct API at off-peak rates</dt>
          <dd>{usd(offBill)}</dd>
        </dl>

        <div className="calc__passes">
          {passes.map((pass) => {
            const pct = Math.min(100, pass.bill > 0 ? (pass.limit / pass.bill) * 100 : 100);
            const note =
              pass.bill <= pass.limit
                ? "Covers this month in full; " +
                  usd(pass.limit - pass.bill) +
                  " of the allowance is unused."
                : "Covers " +
                  usd(pass.limit) +
                  " of " +
                  usd(pass.bill) +
                  "; " +
                  usd(pass.bill - pass.limit) +
                  " is left over.";
            return (
              <div className={`calc__pass calc__pass--${pass.id}`} key={pass.id}>
                <div className="calc__pass-head">
                  <span className="calc__pass-name">
                    <img src={pass.icon} alt="" width="18" height="18" />
                    {pass.label}
                  </span>
                  <span className="calc__pass-pct">{Math.round(pct)}% covered</span>
                </div>
                <div className="calc__bar" aria-hidden="true">
                  <i style={{ width: pct.toFixed(1) + "%" }} />
                </div>
                <p className="calc__note">{note}</p>
                {pass.note ? <p className="calc__note">{pass.note}</p> : null}
              </div>
            );
          })}
        </div>

        <p className="calc__basis">
          RouterPlus and OpenKodo compare the peak bill with their $125 and $40 allowances. Vercel's
          bar compares the off-peak bill with its $50 off-peak allowance. OpenKodo charges list
          price, so its $40 stretches to $80 of peak-rate usage off-peak.
        </p>
      </div>
    </div>
  );
}
