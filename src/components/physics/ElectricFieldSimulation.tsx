import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { MathTex } from '../MathTex';
import { Button, Check, Choice, Note, PlayButton, Readouts, SimCanvas, SimLayout, Slider } from '../ui';
import {
  INK,
  drawGraphPaper,
  drawLabel,
  drawVector,
  prepareCanvas,
  startsPlaying,
  useFontsReady,
} from '../../utils/canvas';
import { useTheme } from '../../utils/theme';

const W = 800;
const H = 450;

interface PointCharge {
  id: string;
  x: number; // canvas coordinates
  y: number;
  q: number; // in microCoulombs (e.g. +2 or -2)
}

interface TestParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  q: number; // +1 or -1
  trail: { x: number; y: number }[];
}

const PAIR: PointCharge[] = [
  { id: 'c1', x: 260, y: 220, q: 2 },
  { id: 'c2', x: 540, y: 220, q: -2 },
];

const FOUR: PointCharge[] = [
  { id: 'c1', x: 300, y: 150, q: 2 },
  { id: 'c2', x: 500, y: 150, q: -2 },
  { id: 'c3', x: 300, y: 290, q: -2 },
  { id: 'c4', x: 500, y: 290, q: 2 },
];

/** Where the Add charge button tries to put a charge, in order, so it never lands on another one. */
const FREE_SPOTS = [400, 200, 600, 100, 700, 300, 500].flatMap((x) => [220, 340, 100].map((y) => ({ x, y })));

let nextId = 0;

export const ElectricFieldSimulation: React.FC = () => {
  const [charges, setCharges] = useState<PointCharge[]>(PAIR);
  const [showField, setShowField] = useState<boolean>(true);
  const [vectorScale, setVectorScale] = useState<number>(2.0);
  const [newCharge, setNewCharge] = useState<number>(2); // microCoulombs
  const [testParticles, setTestParticles] = useState<TestParticle[]>([]);
  const [isSimulatingParticles, setIsSimulatingParticles] = useState<boolean>(startsPlaying);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggedChargeIdRef = useRef<string | null>(null);
  /** Where a press on empty space began. It adds a charge only if it ends there: a swipe scrolls the page. */
  const pressRef = useRef<{ x: number; y: number } | null>(null);
  const theme = useTheme();
  const fontsReady = useFontsReady();

  const arrange = (layout: PointCharge[]) => {
    setCharges(layout);
    setTestParticles([]);
  };

  const placeCharge = (x: number, y: number) =>
    setCharges((prev) => [...prev, { id: `charge_${nextId++}`, x, y, q: newCharge }]);

  const handleAddCharge = () => {
    const spot =
      FREE_SPOTS.find((s) => charges.every((c) => Math.hypot(c.x - s.x, c.y - s.y) > 70)) ?? FREE_SPOTS[0];
    placeCharge(spot.x, spot.y);
  };

  const handleRelease = (qSign: number) => {
    setTestParticles((prev) => [
      ...prev,
      {
        x: 400,
        y: 100,
        vx: (Math.random() - 0.5) * 40,
        vy: 20,
        q: qSign,
        trail: [{ x: 400, y: 100 }],
      },
    ]);
    setIsSimulatingParticles(true);
  };

  const pointerPosition = (canvas: HTMLCanvasElement, point: { clientX: number; clientY: number }) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((point.clientX - rect.left) / rect.width) * W,
      y: ((point.clientY - rect.top) / rect.height) * H,
      k: Math.max(1, W / rect.width),
    };
  };

  const chargeAt = useCallback(
    (canvas: HTMLCanvasElement, point: { clientX: number; clientY: number }) => {
      const { x, y, k } = pointerPosition(canvas, point);
      return charges.find((c) => Math.hypot(c.x - x, c.y - y) < 22 * k);
    },
    [charges]
  );

  // A touch that starts on a charge drags it. Anywhere else the browser is free to scroll.
  // React's own touch handlers cannot stop a scroll, so this one is added by hand.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const holdPage = (e: TouchEvent) => {
      if (e.touches.length === 1 && chargeAt(canvas, e.touches[0])) e.preventDefault();
    };
    canvas.addEventListener('touchstart', holdPage, { passive: false });
    return () => canvas.removeEventListener('touchstart', holdPage);
  }, [chargeAt]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const hit = chargeAt(e.currentTarget, e);
    if (hit) {
      draggedChargeIdRef.current = hit.id;
      e.currentTarget.setPointerCapture(e.pointerId);
    } else {
      pressRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const id = draggedChargeIdRef.current;
    if (!id) return;
    const point = pointerPosition(e.currentTarget, e);
    const x = Math.min(W - 16, Math.max(16, point.x));
    const y = Math.min(H - 16, Math.max(16, point.y));
    setCharges((prev) => prev.map((c) => (c.id === id ? { ...c, x, y } : c)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const press = pressRef.current;
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10) {
      const { x, y } = pointerPosition(e.currentTarget, e);
      placeCharge(x, y);
    }
    handlePointerCancel();
  };

  const handlePointerCancel = () => {
    draggedChargeIdRef.current = null;
    pressRef.current = null;
  };

  // Physics animation loop for test charges
  useEffect(() => {
    if (!isSimulatingParticles || testParticles.length === 0) return;

    let animId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      setTestParticles((particles) =>
        particles
          .map((p) => {
            let Ex = 0;
            let Ey = 0;
            const k = 4000; // electrostatic scale factor

            for (const c of charges) {
              const dx = p.x - c.x;
              const dy = p.y - c.y;
              const rSq = dx * dx + dy * dy;
              const r = Math.sqrt(rSq);
              if (r < 12) continue; // collision threshold
              const force = (k * c.q) / (rSq * r);
              Ex += force * dx;
              Ey += force * dy;
            }

            // Acceleration a = q * E / m
            const ax = p.q * Ex;
            const ay = p.q * Ey;

            const nVx = p.vx + ax * dt;
            const nVy = p.vy + ay * dt;
            const nX = p.x + nVx * dt;
            const nY = p.y + nVy * dt;

            const newTrail = [...p.trail, { x: nX, y: nY }];
            if (newTrail.length > 80) newTrail.shift();

            return {
              ...p,
              x: nX,
              y: nY,
              vx: nVx,
              vy: nVy,
              trail: newTrail,
            };
          })
          .filter(
            (p) =>
              p.x > -50 &&
              p.x < 850 &&
              p.y > -50 &&
              p.y < 500 &&
              !charges.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 14)
          )
      );

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [charges, isSimulatingParticles, testParticles.length]);

  // Canvas drawing
  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, W, H);
    if (!view) return;
    const { ctx, k } = view;
    const bold = Math.min(k, 1.6);

    drawGraphPaper(ctx, W, H);

    const kConstant = 8000;
    const chargeRadius = 13 * bold;

    // Field direction, sampled on a grid. Longer and darker means stronger.
    if (showField && charges.length > 0) {
      const spacing = k > 1.4 ? 50 : 40;
      for (let x = spacing / 2; x < W; x += spacing) {
        for (let y = spacing / 2; y < H; y += spacing) {
          let Ex = 0;
          let Ey = 0;
          let tooClose = false;
          for (const c of charges) {
            const dx = x - c.x;
            const dy = y - c.y;
            const rSq = dx * dx + dy * dy;
            const r = Math.sqrt(rSq);
            if (r < chargeRadius + 10) {
              tooClose = true;
              break;
            }
            const fieldMag = (kConstant * c.q) / (rSq * r);
            Ex += fieldMag * dx;
            Ey += fieldMag * dy;
          }
          const totalE = Math.hypot(Ex, Ey);
          if (tooClose || totalE < 0.001) continue;

          const length = Math.min(spacing * 0.9, (11 + 6 * Math.log(totalE + 1)) * (0.5 + vectorScale / 4) * Math.min(k, 1.4));
          const half = { x: (Ex / totalE) * (length / 2), y: (Ey / totalE) * (length / 2) };
          ctx.globalAlpha = Math.min(1, 0.45 + totalE / 8);
          drawVector(view, { x: x - half.x, y: y - half.y }, { x: x + half.x, y: y + half.y }, {
            color: INK.pencil,
            width: 1.5,
          });
        }
      }
      ctx.globalAlpha = 1;
    }

    const drawSign = (x: number, y: number, positive: boolean, r: number) => {
      ctx.fillStyle = positive ? INK.positive : INK.negative;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK.paper;
      ctx.lineWidth = r * 0.2;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.5, y);
      ctx.lineTo(x + r * 0.5, y);
      if (positive) {
        ctx.moveTo(x, y - r * 0.5);
        ctx.lineTo(x, y + r * 0.5);
      }
      ctx.stroke();
    };

    charges.forEach((c) => drawSign(c.x, c.y, c.q > 0, chargeRadius));

    testParticles.forEach((p) => {
      if (p.trail.length > 1) {
        ctx.strokeStyle = p.q > 0 ? INK.positive : INK.negative;
        ctx.lineWidth = 2 * bold;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        p.trail.forEach((point, i) => {
          if (i === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 5) {
        const length = Math.min(70, Math.max(24, speed * 0.4 * vectorScale));
        const along = { x: p.vx / speed, y: p.vy / speed };
        drawVector(view, p, { x: p.x + along.x * length, y: p.y + along.y * length }, {
          color: INK.velocity,
          label: 'v',
          labelOffset: { x: along.x * 13 * bold, y: along.y * 13 * bold },
          labelAlign: 'center',
        });
      }
      drawSign(p.x, p.y, p.q > 0, 7 * bold);
    });

    if (charges.length === 0) {
      drawLabel(view, 'Tap here to place a charge', W / 2, H / 2, { color: INK.pencil, size: 15, align: 'center' });
    }
  }, [charges, fontsReady, theme, showField, testParticles, vectorScale]);

  const positives = charges.filter((c) => c.q > 0).length;
  const negatives = charges.length - positives;

  return (
    <SimLayout
      title="Field around point charges"
      intro="Drag a charge, or tap an empty space to add one, and watch the field rearrange. Then release a test charge into it."
      stage={
        <SimCanvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="cursor-crosshair"
          label={`Electric field of ${positives} positive and ${negatives} negative charges, with arrows pointing away from positive charges and towards negative ones.`}
        />
      }
      actions={
        <>
          <PlayButton playing={isSimulatingParticles} onChange={setIsSimulatingParticles} />
          <Button onClick={() => handleRelease(1)}>Release positive</Button>
          <Button onClick={() => handleRelease(-1)}>Release negative</Button>
          <Check label="Show field" checked={showField} onChange={setShowField} swatch={INK.pencil} />
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: 'Positive charges, +2 µC', value: positives, swatch: INK.positive },
            { label: 'Negative charges, −2 µC', value: negatives, swatch: INK.negative },
            { label: 'Test charges moving', value: testParticles.length },
          ]}
        />
      }
      controls={
        <>
          <Choice
            label="Next charge"
            options={[
              { value: 2, label: '+2 µC' },
              { value: -2, label: '−2 µC' },
            ]}
            value={newCharge}
            onChange={setNewCharge}
          />
          <Button onClick={handleAddCharge} className="w-full">
            <Plus aria-hidden="true" className="size-4" />
            Add charge
          </Button>
          <div className="space-y-2 border-t border-rule pt-4">
            <h3 className="text-sm text-pencil">Arrangements</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => arrange(PAIR)}>Pair</Button>
              <Button onClick={() => arrange(FOUR)}>Four</Button>
            </div>
            <Button
              variant="quiet"
              onClick={() => arrange([])}
              disabled={charges.length === 0 && testParticles.length === 0}
            >
              Clear all charges
            </Button>
          </div>
          <Slider
            label="Arrow length"
            display={`× ${vectorScale.toFixed(1)}`}
            value={vectorScale}
            min={1}
            max={4}
            step={0.5}
            onChange={setVectorScale}
          />
        </>
      }
      notes={
        <>
          <Note title="Field of one point charge">
            <MathTex block math="E = \frac{Q}{4\pi\varepsilon_0 r^2}" />
            <p className="text-pencil">
              The field points away from a positive charge and towards a negative one. Doubling the distance makes it
              four times weaker.
            </p>
          </Note>
          <Note title="Several charges together">
            <MathTex block math="\vec{E} = \vec{E}_1 + \vec{E}_2 + \cdots" />
            <p className="text-pencil">
              Add the fields as vectors. Each arrow shows the direction of the force on a small positive charge placed
              there.
            </p>
          </Note>
        </>
      }
    />
  );
};
