import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { MathTex } from '../MathTex';
import { Button, Note, PlayButton, Readouts, SimCanvas, SimLayout, Slider } from '../ui';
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
const GRAVITY = 9.81; // m/s^2

export const CircularMotionBanking: React.FC = () => {
  const [bankAngle, setBankAngle] = useState<number>(30); // degrees
  const [radius, setRadius] = useState<number>(50); // m
  const [mass, setMass] = useState<number>(1000); // kg
  const [vectorScale, setVectorScale] = useState<number>(2.5);
  const [isPlaying, setIsPlaying] = useState<boolean>(startsPlaying);
  const [phi, setPhi] = useState<number>(0); // angle around the circle

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const theme = useTheme();
  const fontsReady = useFontsReady();

  // Speed that needs no friction: v = sqrt(r * g * tan(theta))
  const theta = (bankAngle * Math.PI) / 180;
  const designSpeed = Math.sqrt(radius * GRAVITY * Math.tan(theta));

  const weight = mass * GRAVITY;
  const normalForce = weight / Math.cos(theta);
  const centripetalForce = normalForce * Math.sin(theta); // N sin(theta) = m v^2 / r

  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.03);
      lastTime = time;

      const omega = designSpeed / radius;
      setPhi((p) => (p + omega * dt) % (Math.PI * 2));

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [designSpeed, isPlaying, radius]);

  // Canvas drawing: the circle on the left, a cross-section of the track on the right
  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, W, H);
    if (!view) return;
    const { ctx, k } = view;
    const bold = Math.min(k, 1.6);

    drawGraphPaper(ctx, W, H);

    const divide = 380;
    ctx.strokeStyle = INK.rule;
    ctx.lineWidth = 1.5 * bold;
    ctx.beginPath();
    ctx.moveTo(divide, 0);
    ctx.lineTo(divide, H);
    ctx.stroke();

    drawLabel(view, 'Circular path', divide / 2, 32, { color: INK.pencil, align: 'center' });
    drawLabel(view, 'Cross-section', (divide + W) / 2, 32, { color: INK.pencil, align: 'center' });

    // The circle, seen at an angle
    const centre = { x: divide / 2, y: 240 };
    const rx = 125;
    const ry = 55;
    ctx.strokeStyle = INK.pencil;
    ctx.lineWidth = 2 * bold;
    ctx.beginPath();
    ctx.ellipse(centre.x, centre.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    const car = { x: centre.x + rx * Math.cos(phi), y: centre.y + ry * Math.sin(phi) };
    ctx.lineWidth = 1 * bold;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(centre.x, centre.y);
    ctx.lineTo(car.x, car.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = INK.pencil;
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, 3.5 * bold, 0, Math.PI * 2);
    ctx.fill();

    const inward = 0.18 * vectorScale;
    drawVector(
      view,
      car,
      { x: car.x + (centre.x - car.x) * inward, y: car.y + (centre.y - car.y) * inward },
      { color: INK.resultant }
    );
    const vEnd = {
      x: car.x - Math.sin(phi) * 22 * vectorScale,
      y: car.y + Math.cos(phi) * 11 * vectorScale,
    };
    const vAngle = Math.atan2(vEnd.y - car.y, vEnd.x - car.x);
    drawVector(view, car, vEnd, {
      color: INK.velocity,
      label: 'v',
      labelOffset: { x: Math.cos(vAngle) * 14 * bold, y: Math.sin(vAngle) * 14 * bold },
      labelAlign: 'center',
    });
    ctx.fillStyle = INK.ink;
    ctx.beginPath();
    ctx.arc(car.x, car.y, 6 * bold, 0, Math.PI * 2);
    ctx.fill();

    // Banked track. Steep angles get a shorter base so the whole wedge stays in view.
    const blockX = 610;
    const baseY = 340;
    const rampW = Math.min(300, 230 / Math.tan(theta));
    const rampH = rampW * Math.tan(theta);
    const rampX = blockX - rampW / 2;
    ctx.fillStyle = INK.shade;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5 * bold;
    ctx.beginPath();
    ctx.moveTo(rampX, baseY);
    ctx.lineTo(rampX + rampW, baseY);
    ctx.lineTo(rampX + rampW, baseY - rampH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const contactY = baseY - rampH / 2;
    ctx.save();
    ctx.translate(blockX, contactY);
    ctx.rotate(-theta);
    ctx.fillStyle = INK.paper;
    ctx.fillRect(-24, -26, 48, 26);
    ctx.strokeRect(-24, -26, 48, 26);
    ctx.restore();

    ctx.lineWidth = 1.5 * bold;
    ctx.beginPath();
    ctx.arc(rampX, baseY, Math.min(40, rampW * 0.4), 0, -theta, true);
    ctx.stroke();
    drawLabel(view, `θ = ${bankAngle}°`, rampX, baseY + 24 * bold, { align: 'left' });

    // Forces act at the middle of the car. One scale for all four arrows.
    const body = { x: blockX - 13 * Math.sin(theta), y: contactY - 13 * Math.cos(theta) };
    const mg = Math.min(28 * vectorScale, 110, 165 * Math.cos(theta));
    const n = mg / Math.cos(theta);
    const nEnd = { x: body.x - n * Math.sin(theta), y: body.y - mg };

    ctx.strokeStyle = INK.pencil;
    ctx.lineWidth = 1 * bold;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(body.x, nEnd.y);
    ctx.lineTo(nEnd.x, nEnd.y);
    ctx.lineTo(nEnd.x, body.y);
    ctx.stroke();
    ctx.setLineDash([]);

    drawVector(view, body, { x: body.x, y: body.y - mg }, {
      color: INK.contact,
      dashed: true,
      width: 1.8,
      label: 'N cos θ',
      labelOffset: { x: 10, y: 0 },
    });
    drawVector(view, body, nEnd, {
      color: INK.contact,
      label: 'N',
      labelOffset: { x: -8, y: -8 * bold },
    });
    drawVector(view, body, { x: body.x, y: body.y + mg }, {
      color: INK.weight,
      label: 'mg',
      labelOffset: { x: 10, y: 0 },
    });
    drawVector(view, body, { x: nEnd.x, y: body.y }, { color: INK.resultant });
    // A long arrow has room for its label underneath, a short one does not
    const short = body.x - nEnd.x < 60;
    drawLabel(
      view,
      'N sin θ',
      short ? Math.min(nEnd.x - 10, body.x - 36) : body.x - 34,
      short ? body.y : body.y + 24 * bold,
      { color: INK.resultant, weight: 600, align: 'right' }
    );
  }, [bankAngle, fontsReady, theme, phi, theta, vectorScale]);

  return (
    <SimLayout
      title="Car on a banked curve"
      intro="Tilt the track and see how the sideways part of the normal force grows, with no friction needed."
      stage={
        <SimCanvas
          ref={canvasRef}
          width={W}
          height={H}
          label={`Left: a car moves round a horizontal circle, with its velocity along the path and the resultant force towards the centre. Right: a cross-section of the track banked at ${bankAngle} degrees, showing weight mg down, normal force N at right angles to the track, and its components N cos θ up and N sin θ towards the centre.`}
        />
      }
      actions={
        <>
          <PlayButton playing={isPlaying} onChange={setIsPlaying} />
          <Button onClick={() => setPhi(0)}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Back to start
          </Button>
        </>
      }
      readouts={
        <Readouts
          items={[
            {
              label: 'Speed without friction',
              value: `${designSpeed.toFixed(1)} m s⁻¹`,
              swatch: INK.velocity,
            },
            { label: 'The same in km h⁻¹', value: `${(designSpeed * 3.6).toFixed(0)} km h⁻¹` },
            { label: 'Weight, mg', value: `${weight.toFixed(0)} N`, swatch: INK.weight },
            { label: 'Normal force, N', value: `${normalForce.toFixed(0)} N`, swatch: INK.contact },
            { label: 'Resultant, N\u00a0sin\u00a0θ', value: `${centripetalForce.toFixed(0)} N`, swatch: INK.resultant },
          ]}
        />
      }
      controls={
        <>
          <Slider
            label="Bank angle, θ"
            display={`${bankAngle}°`}
            value={bankAngle}
            min={10}
            max={65}
            step={1}
            onChange={setBankAngle}
          />
          <Slider
            label="Radius of the curve, r"
            display={`${radius} m`}
            value={radius}
            min={20}
            max={150}
            step={5}
            onChange={setRadius}
          />
          <Slider
            label="Mass of the car, m"
            display={`${mass} kg`}
            value={mass}
            min={500}
            max={3000}
            step={100}
            onChange={setMass}
            hint="The forces change with mass. The speed does not."
          />
          <Slider
            label="Arrow length"
            display={`× ${vectorScale.toFixed(1)}`}
            value={vectorScale}
            min={1}
            max={5}
            step={0.5}
            onChange={setVectorScale}
          />
        </>
      }
      notes={
        <>
          <Note title="Resolve the normal force">
            <MathTex block math="N\cos\theta = mg \qquad N\sin\theta = \frac{mv^2}{r}" />
            <p className="text-pencil">
              The vertical part balances the weight. The horizontal part is the resultant that provides the
              centripetal acceleration.
            </p>
          </Note>
          <Note title="Divide the two equations">
            <MathTex block math="\tan\theta = \frac{v^2}{rg} \implies v = \sqrt{rg\tan\theta}" />
            <p className="text-pencil">
              N and m both cancel, so one speed suits every car on the bend, whatever its mass.
            </p>
          </Note>
        </>
      }
    />
  );
};
