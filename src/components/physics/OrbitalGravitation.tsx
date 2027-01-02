import React, { useState, useEffect, useRef, useCallback } from 'react';
import { INK, drawGraphPaper, drawLabel, drawVector, prepareCanvas, startsPlaying, useResizeCount } from '../../utils/canvas';
import { useTheme } from '../../utils/theme';
import { MathTex } from '../MathTex';
import { Button, Check, Note, PlayButton, Readouts, SimCanvas, SimLayout, Slider } from '../ui';

const W = 800;
const H = 450;
const PLANET_RADIUS = 26;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Scale that keeps the whole path on the sheet: the full ellipse if bound, the way out to the relaunch distance if not. */
function fitScale(sat: { x: number; y: number; vx: number; vy: number }, gm: number) {
  const r = Math.hypot(sat.x, sat.y) || 0.001;
  const vSq = sat.vx * sat.vx + sat.vy * sat.vy;
  const energy = vSq / 2 - gm / r;
  if (energy >= 0) return 0.36;

  const rv = sat.x * sat.vx + sat.y * sat.vy;
  const ex = ((vSq - gm / r) * sat.x - rv * sat.vx) / gm;
  const ey = ((vSq - gm / r) * sat.y - rv * sat.vy) / gm;
  const e = Math.hypot(ex, ey);
  const a = -gm / (2 * energy);
  const b = a * Math.sqrt(Math.max(0, 1 - e * e));
  const ux = e > 1e-6 ? ex / e : 1;
  const uy = e > 1e-6 ? ey / e : 0;
  const reachX = a * Math.abs(ex) + Math.hypot(a * ux, b * uy);
  const reachY = a * Math.abs(ey) + Math.hypot(a * uy, b * ux);
  return clamp(Math.min(1, 370 / reachX, 200 / reachY), 0.36, 1);
}

export const OrbitalGravitation: React.FC = () => {
  const [initVelocity, setInitVelocity] = useState<number>(32); // initial tangential speed
  const [initRadius, setInitRadius] = useState<number>(180); // simulation units from centre
  const [centralMass, setCentralMass] = useState<number>(184000); // GM, simulation units: 32 at 180 is a circular orbit
  const [vectorScale, setVectorScale] = useState<number>(2.5);
  const [isPlaying, setIsPlaying] = useState<boolean>(startsPlaying);
  const [showKeplerArea, setShowKeplerArea] = useState<boolean>(true);
  const theme = useTheme();
  const resized = useResizeCount();

  // Position and velocity of satellite: relative to center (0, 0)
  const [sat, setSat] = useState<{ x: number; y: number; vx: number; vy: number }>({
    x: 180,
    y: 0,
    vx: 0,
    vy: -32,
  });

  const trailRef = useRef<{ x: number; y: number }[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  /** Start again on the right of the planet, moving straight up. */
  const launch = useCallback((radius: number, speed: number) => {
    setSat({ x: radius, y: 0, vx: 0, vy: -speed });
    trailRef.current = [{ x: radius, y: 0 }];
  }, []);

  const handleReset = useCallback(() => launch(initRadius, initVelocity), [initRadius, initVelocity, launch]);

  const launchAt = (speed: number) => {
    setInitVelocity(Math.round(speed));
    launch(initRadius, speed);
  };
  const setCircularPreset = () => launchAt(Math.sqrt(centralMass / initRadius));
  // 5% above escape speed, so the total energy is clearly positive
  const setEscapePreset = () => launchAt(1.05 * Math.sqrt((2 * centralMass) / initRadius));

  // Update physics with RK4 for high orbital accuracy
  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = 2 * Math.min((time - lastTime) / 1000, 0.03); // twice real time, so an orbit takes about 18 s
      lastTime = time;

      setSat((prev) => {
        // It has hit the planet and stays there until it is relaunched
        if (Math.hypot(prev.x, prev.y) <= PLANET_RADIUS) return prev;

        const computeAccel = (px: number, py: number) => {
          const rSq = px * px + py * py;
          const r = Math.sqrt(rSq);
          const aMag = centralMass / rSq;
          return {
            ax: -aMag * (px / r),
            ay: -aMag * (py / r),
          };
        };

        // RK4 step
        const a1 = computeAccel(prev.x, prev.y);
        const k1v = { x: a1.ax * dt, y: a1.ay * dt };
        const k1r = { x: prev.vx * dt, y: prev.vy * dt };

        const a2 = computeAccel(prev.x + 0.5 * k1r.x, prev.y + 0.5 * k1r.y);
        const k2v = { x: a2.ax * dt, y: a2.ay * dt };
        const k2r = { x: (prev.vx + 0.5 * k1v.x) * dt, y: (prev.vy + 0.5 * k1v.y) * dt };

        const a3 = computeAccel(prev.x + 0.5 * k2r.x, prev.y + 0.5 * k2r.y);
        const k3v = { x: a3.ax * dt, y: a3.ay * dt };
        const k3r = { x: (prev.vx + 0.5 * k2v.x) * dt, y: (prev.vy + 0.5 * k2v.y) * dt };

        const a4 = computeAccel(prev.x + k3r.x, prev.y + k3r.y);
        const k4v = { x: a4.ax * dt, y: a4.ay * dt };
        const k4r = { x: (prev.vx + k3v.x) * dt, y: (prev.vy + k3v.y) * dt };

        const nextX = prev.x + (k1r.x + 2 * k2r.x + 2 * k3r.x + k4r.x) / 6;
        const nextY = prev.y + (k1r.y + 2 * k2r.y + 2 * k3r.y + k4r.y) / 6;
        const nextVx = prev.vx + (k1v.x + 2 * k2v.x + 2 * k3v.x + k4v.x) / 6;
        const nextVy = prev.vy + (k1v.y + 2 * k2v.y + 2 * k3v.y + k4v.y) / 6;

        trailRef.current.push({ x: nextX, y: nextY });
        if (trailRef.current.length > 600) trailRef.current.shift();

        // Respawn if escaped far away
        if (Math.hypot(nextX, nextY) > 600) {
          setTimeout(handleReset, 100);
          return prev;
        }

        return { x: nextX, y: nextY, vx: nextVx, vy: nextVy };
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [centralMass, handleReset, isPlaying]);

  // Canvas drawing
  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, W, H);
    if (!view) return;
    const { ctx, k } = view;
    const scale = fitScale(sat, centralMass);
    const at = (x: number, y: number) => ({ x: W / 2 + x * scale, y: H / 2 + y * scale });
    const centre = at(0, 0);

    drawGraphPaper(ctx, W, H);

    // Circle through the launch point, to judge the path against
    ctx.strokeStyle = INK.pencil;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, initRadius * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (showKeplerArea && trailRef.current.length > 30) {
      ctx.fillStyle = INK.velocity;
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.moveTo(centre.x, centre.y);
      trailRef.current.slice(-30).forEach((pt) => {
        const p = at(pt.x, pt.y);
        ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (trailRef.current.length > 1) {
      ctx.strokeStyle = INK.velocity;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      trailRef.current.forEach((pt, i) => {
        const p = at(pt.x, pt.y);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }

    const satellite = at(sat.x, sat.y);
    const r = Math.hypot(sat.x, sat.y) || 0.001;
    const speed = Math.hypot(sat.vx, sat.vy) || 0.001;
    const inward = { x: -sat.x / r, y: -sat.y / r };
    const forward = { x: sat.vx / speed, y: sat.vy / speed };

    // Radius
    ctx.strokeStyle = INK.pencil;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(centre.x, centre.y);
    ctx.lineTo(satellite.x, satellite.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Planet
    const planet = Math.max(12, PLANET_RADIUS * scale);
    ctx.fillStyle = INK.shade;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, planet, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Arrow lengths follow the size of each quantity. The force arrow stops short of the planet.
    const gap = 8 + 8 * k;
    const inside = (p: { x: number; y: number }) => ({
      x: clamp(p.x, 16 * k, W - 16 * k),
      y: clamp(p.y, 11 * k, H - 11 * k),
    });
    const forceLength = Math.min((centralMass / (r * r)) * 5.5 * vectorScale, Math.max(0, r * scale - planet - 6));
    const forceTip = {
      x: satellite.x + inward.x * forceLength,
      y: satellite.y + inward.y * forceLength,
    };
    const speedLength = Math.min(speed * 1.2 * vectorScale, 160);
    const speedTip = {
      x: satellite.x + forward.x * speedLength,
      y: satellite.y + forward.y * speedLength,
    };
    drawVector(view, satellite, forceTip, { color: INK.weight });
    drawVector(view, satellite, speedTip, { color: INK.velocity });

    ctx.fillStyle = INK.ink;
    ctx.beginPath();
    ctx.arc(satellite.x, satellite.y, 5 * Math.min(k, 1.5), 0, Math.PI * 2);
    ctx.fill();

    // F sits on the side of its arrow away from v, so the two labels never meet
    const fLabel = inside({
      x: (satellite.x + forceTip.x) / 2 - forward.x * gap,
      y: (satellite.y + forceTip.y) / 2 - forward.y * gap,
    });
    const vLabel = inside({ x: speedTip.x + forward.x * gap, y: speedTip.y + forward.y * gap });
    if (forceLength > 12) drawLabel(view, 'F', fLabel.x, fLabel.y, { color: INK.weight, weight: 600, align: 'center' });
    drawLabel(view, 'v', vLabel.x, vLabel.y, { color: INK.velocity, weight: 600, align: 'center' });
  }, [centralMass, initRadius, resized, theme, sat, showKeplerArea, vectorScale]);

  // Current physics values
  const currentR = Math.hypot(sat.x, sat.y);
  const currentV = Math.hypot(sat.vx, sat.vy);
  const vCircAtR = Math.sqrt(centralMass / currentR);
  const vEscAtR = Math.sqrt((2 * centralMass) / currentR);
  const totalEnergy = 0.5 * currentV * currentV - centralMass / currentR;
  const bound = totalEnergy < 0;
  const crashed = currentR <= PLANET_RADIUS;

  return (
    <SimLayout
      title="Orbits"
      intro="Press Circular orbit or Escape, then compare the satellite's speed with the two speeds that decide its path."
      stage={
        <SimCanvas
          ref={canvasRef}
          width={W}
          height={H}
          label={`A satellite moving around a planet. The force arrow F points to the planet and the velocity arrow v points along the path. ${
            crashed ? 'The satellite has hit the planet.' : bound ? 'The orbit is bound.' : 'The satellite is escaping.'
          }`}
        />
      }
      actions={
        <>
          <PlayButton playing={isPlaying} onChange={setIsPlaying} />
          <Button onClick={handleReset}>Relaunch</Button>
          <Button onClick={setCircularPreset}>Circular orbit</Button>
          <Button onClick={setEscapePreset}>Escape</Button>
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: 'Speed now', value: `${currentV.toFixed(1)} km s⁻¹`, swatch: INK.velocity },
            { label: 'Circular orbit needs', value: `${vCircAtR.toFixed(1)} km s⁻¹` },
            { label: 'Escape needs', value: `${vEscAtR.toFixed(1)} km s⁻¹` },
            {
              label: bound ? 'Total energy is negative' : 'Total energy is positive',
              value: crashed ? 'Hit the planet' : bound ? 'Bound orbit' : 'Escaping',
            },
          ]}
        />
      }
      controls={
        <>
          <Slider
            label={
              <>
                Launch speed <MathTex math="v_0" />
              </>
            }
            display={`${initVelocity} km s⁻¹`}
            min={15}
            max={90}
            step={1}
            value={initVelocity}
            onChange={(value) => {
              setInitVelocity(value);
              launch(initRadius, value);
            }}
          />
          <Slider
            label={
              <>
                Launch distance <MathTex math="r_0" />
              </>
            }
            display={`${initRadius} units`}
            min={100}
            max={260}
            step={10}
            value={initRadius}
            onChange={(value) => {
              setInitRadius(value);
              launch(value, initVelocity);
            }}
          />
          <Slider
            label={
              <>
                Planet&apos;s <MathTex math="GM" />
              </>
            }
            display={`${centralMass.toLocaleString('en-GB')} units`}
            min={90000}
            max={360000}
            step={2000}
            value={centralMass}
            onChange={setCentralMass}
            hint="Distance and mass are in simulation units, not those of a real planet."
          />
          <Check
            label="Shade the area swept (equal areas in equal times)"
            checked={showKeplerArea}
            onChange={setShowKeplerArea}
          />
          <Slider
            label="Arrow length"
            display={`${vectorScale.toFixed(1)}×`}
            min={1}
            max={5}
            step={0.5}
            value={vectorScale}
            onChange={setVectorScale}
          />
        </>
      }
      notes={
        <>
          <Note title="Speed for a circular orbit">
            <MathTex block math="\frac{GMm}{r^2} = \frac{mv^2}{r} \implies v = \sqrt{\frac{GM}{r}}" />
            <p className="text-pencil">Gravity is the only force, so it provides all of the centripetal force.</p>
          </Note>
          <Note title="Escape speed">
            <MathTex block math="\tfrac{1}{2}mv^2 - \frac{GMm}{r} = 0 \implies v = \sqrt{\frac{2GM}{r}}" />
            <p className="text-pencil">
              At this speed or faster the total energy is not negative, so the satellite never comes back.
            </p>
          </Note>
          <Note title="Total energy in a circular orbit">
            <MathTex block math="E = \frac{GMm}{2r} - \frac{GMm}{r} = -\frac{GMm}{2r}" />
            <p className="text-pencil">
              The satellite is bound because this is negative. If drag takes energy away, r falls and the satellite
              speeds up.
            </p>
          </Note>
        </>
      }
    />
  );
};
