import React, { useState, useEffect, useRef } from 'react';
import {
  INK,
  type CanvasView,
  drawGraphPaper,
  drawLabel,
  drawVector,
  prepareCanvas,
  useFontsReady, useResizeCount,
} from '../../utils/canvas';
import { currentTheme, useTheme } from '../../utils/theme';
import { MathTex } from '../MathTex';
import { Choice, Note, Readouts, SimCanvas, SimLayout, Slider } from '../ui';

const W = 800;
const H = 450;
/** The screen drawn on the canvas shows this much of the real one. */
const SCREEN_MM = 20;

// Helper to convert wavelength in nm to RGB
function nmToRgb(wavelength: number): [number, number, number] {
  let r = 0, g = 0, b = 0;
  if (wavelength >= 380 && wavelength < 440) {
    r = -(wavelength - 440) / (440 - 380);
    b = 1.0;
  } else if (wavelength >= 440 && wavelength < 490) {
    g = (wavelength - 440) / (490 - 440);
    b = 1.0;
  } else if (wavelength >= 490 && wavelength < 510) {
    g = 1.0;
    b = -(wavelength - 510) / (510 - 490);
  } else if (wavelength >= 510 && wavelength < 580) {
    r = (wavelength - 510) / (580 - 510);
    g = 1.0;
  } else if (wavelength >= 580 && wavelength < 645) {
    r = 1.0;
    g = -(wavelength - 645) / (645 - 580);
  } else if (wavelength >= 645 && wavelength <= 750) {
    r = 1.0;
  }

  // Intensity factor at edges of vision
  let factor = 1.0;
  if (wavelength >= 380 && wavelength < 420) {
    factor = 0.3 + (0.7 * (wavelength - 380)) / (420 - 380);
  } else if (wavelength >= 700 && wavelength <= 750) {
    factor = 0.3 + (0.7 * (750 - wavelength)) / (750 - 700);
  }

  const red = Math.round(255 * Math.pow(r * factor, 0.8));
  const green = Math.round(255 * Math.pow(g * factor, 0.8));
  const blue = Math.round(255 * Math.pow(b * factor, 0.8));
  return [red, green, blue];
}

/** Light intensity at a height on the screen, as a fraction of the central maximum. */
function intensityAt(yMm: number, wavelengthNm: number, slitMm: number, distanceM: number) {
  const perSlit = (Math.PI * yMm * 1e-3) / (wavelengthNm * 1e-9 * distanceM);
  const interference = Math.pow(Math.cos(slitMm * 1e-3 * perSlit), 2);
  // Single slit diffraction envelope, for slits 0.04 mm wide
  const alpha = 0.04e-3 * perSlit;
  const envelope = alpha === 0 ? 1 : Math.sin(alpha) / alpha;
  return interference * envelope * envelope;
}

function drawDoubleSlit(
  view: CanvasView,
  p: { wavelength: number; slitDistance: number; screenDistance: number; fringeSpacingMm: number }
) {
  const { ctx, k } = view;
  const top = 48;
  const bottom = H - 18;
  const midY = (top + bottom) / 2;
  const slitsX = 130;
  const screenX = 560;
  const faceX = 592;
  const faceW = 56;
  const curveX = 676;
  const curveW = 104;
  const rgb = nmToRgb(p.wavelength);
  const light = `rgb(${rgb.join(', ')})`;
  // The same hue, dark enough to see on white. On dark paper the light shows as it is.
  const lightOnPaper = currentTheme() === 'dark' ? light : `rgb(${rgb.map((c) => Math.round(c * 0.75)).join(', ')})`;

  const slitGap = 40 + p.slitDistance * 60;
  const slits = [midY - slitGap / 2, midY + slitGap / 2];
  const crest = (16 * p.wavelength) / 532; // spacing of the drawn wavefronts follows the wavelength

  // Wavefronts: plane up to the slits, circular after them
  ctx.save();
  ctx.strokeStyle = lightOnPaper;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  for (let x = slitsX - crest; x > 16; x -= crest) {
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(slitsX, top, screenX - slitsX, bottom - top);
  ctx.clip();
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = 0.5;
  for (const y of slits) {
    for (let r = crest; r < screenX - slitsX + 60; r += crest) {
      ctx.beginPath();
      ctx.arc(slitsX, y, r, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Barrier and screen, side on
  ctx.fillStyle = INK.ink;
  const half = 4;
  ctx.fillRect(slitsX - 3, top, 6, slits[0] - half - top);
  ctx.fillRect(slitsX - 3, slits[0] + half, 6, slits[1] - slits[0] - 2 * half);
  ctx.fillRect(slitsX - 3, slits[1] + half, 6, bottom - slits[1] - half);
  ctx.fillRect(screenX - 3, top, 6, bottom - top);

  // The screen face on, with its fringes
  const mm = (bottom - top) / SCREEN_MM;
  const intensity = (y: number) =>
    intensityAt((y - midY) / mm, p.wavelength, p.slitDistance, p.screenDistance);
  ctx.fillStyle = INK.unlit;
  ctx.fillRect(faceX, top, faceW, bottom - top);
  ctx.save();
  ctx.fillStyle = light;
  for (let y = top; y < bottom; y += 0.5) {
    ctx.globalAlpha = intensity(y);
    ctx.fillRect(faceX, y, faceW, 0.5);
  }
  ctx.restore();

  // Intensity across the screen
  ctx.strokeStyle = INK.ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(curveX, top);
  ctx.lineTo(curveX, bottom);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let y = top; y <= bottom; y += 0.5) {
    const x = curveX + intensity(y) * curveW;
    if (y === top) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const labelY = 22;
  drawLabel(view, 'Slits', slitsX, labelY, { align: 'center' });
  drawLabel(view, 'Screen', faceX + faceW / 2 - 6 * (k - 1), labelY, { align: 'center' });
  drawLabel(view, 'Intensity', W - 8, labelY, { align: 'right' });

  // One fringe spacing, when there is room to mark it
  const spacing = p.fringeSpacingMm * mm;
  if (spacing > 16 * k && spacing < (bottom - top) / 2 - 10) {
    const x = screenX - 16;
    ctx.fillStyle = INK.paper;
    ctx.fillRect(x - 8, midY - spacing - 3, 14, spacing + 6);
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 6, midY);
    ctx.lineTo(x + 4, midY);
    ctx.moveTo(x - 6, midY - spacing);
    ctx.lineTo(x + 4, midY - spacing);
    ctx.moveTo(x - 1, midY);
    ctx.lineTo(x - 1, midY - spacing);
    ctx.stroke();
    drawLabel(view, 'x', x - 12, midY - spacing / 2, { align: 'right', weight: 600 });
  }
}

function drawRefraction(
  view: CanvasView,
  p: { theta1: number; theta2: number | null; n1: number; n2: number }
) {
  const { ctx, k } = view;
  const mid = { x: W / 2, y: H / 2 };
  const ray = 200;

  // The denser the medium, the stronger its tint
  ctx.fillStyle = INK.pencil;
  for (const [n, y] of [
    [p.n1, 0],
    [p.n2, mid.y],
  ]) {
    ctx.globalAlpha = 0.16 * (n - 1);
    ctx.fillRect(0, y, W, mid.y);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = INK.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, mid.y);
  ctx.lineTo(W, mid.y);
  ctx.stroke();

  // Normal
  ctx.strokeStyle = INK.pencil;
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mid.x, 14);
  ctx.lineTo(mid.x, H - 14);
  ctx.stroke();
  ctx.setLineDash([]);

  // A ray leaves the boundary at `angle` from the normal; side and way point it left or right, up or down
  const drawRay = (angle: number, side: 1 | -1, way: 1 | -1, options: { inbound?: boolean; faint?: boolean }) => {
    const far = { x: mid.x + side * ray * Math.sin(angle), y: mid.y + way * ray * Math.cos(angle) };
    const half = { x: (mid.x + far.x) / 2, y: (mid.y + far.y) / 2 };
    const color = options.faint ? INK.pencil : INK.ink;
    const width = options.faint ? 1 : 2.5;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * Math.min(k, 1.6);
    ctx.beginPath();
    ctx.moveTo(mid.x, mid.y);
    ctx.lineTo(far.x, far.y);
    ctx.stroke();
    const [from, to] = options.inbound ? [far, half] : [mid, half];
    drawVector(view, from, to, { color, width });
  };

  const drawAngle = (angle: number, side: 1 | -1, way: 1 | -1, text: string) => {
    if (angle < 0.02) return;
    const normal = (way * Math.PI) / 2;
    const end = normal - side * way * angle;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(mid.x, mid.y, 46, normal, end, side * way > 0);
    ctx.stroke();
    // Inside the angle if it is wide enough, otherwise just beyond the ray
    const reach = 46 + 13 * k;
    const direction = angle > 0.32 * k ? angle / 2 : angle + 0.3 * Math.min(k, 1.4);
    drawLabel(view, text, mid.x + side * reach * Math.sin(direction), mid.y + way * reach * Math.cos(direction), {
      align: 'center',
      weight: 600,
    });
  };

  const total = p.theta2 === null;
  drawRay(p.theta1, 1, -1, { faint: !total });
  drawRay(p.theta1, -1, -1, { inbound: true });
  if (p.theta2 !== null) drawRay(p.theta2, 1, 1, {});
  drawAngle(p.theta1, -1, -1, 'θ₁');
  if (p.theta2 !== null) drawAngle(p.theta2, 1, 1, 'θ₂');

  drawLabel(view, `Medium 1, n = ${p.n1.toFixed(2)}`, 14, 9 + 9 * k);
  drawLabel(view, `Medium 2, n = ${p.n2.toFixed(2)}`, 14, H - 9 - 9 * k);
  if (total) {
    drawLabel(view, 'Total internal reflection', mid.x, mid.y + 40 + 8 * k, { align: 'center', size: 16, weight: 600 });
  }
}

export const WaveOpticsSimulation: React.FC = () => {
  const [mode, setMode] = useState<'double_slit' | 'snell'>('double_slit');

  // Double Slit parameters
  const [wavelength, setWavelength] = useState<number>(532); // nm (green laser)
  const [slitDistance, setSlitDistance] = useState<number>(0.25); // mm
  const [screenDistance, setScreenDistance] = useState<number>(1.2); // metres

  // Snell parameters
  const [incidentAngle, setIncidentAngle] = useState<number>(45); // degrees
  const [n1, setN1] = useState<number>(1.0); // Medium 1
  const [n2, setN2] = useState<number>(1.52); // Medium 2

  const theme = useTheme();
  const resized = useResizeCount();
  const fontsReady = useFontsReady();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Fringe spacing x = λD / a, with every length in millimetres
  const fringeSpacingMm = (wavelength * 1e-6 * (screenDistance * 1e3)) / slitDistance;

  // Snell calculations
  const theta1Rad = (incidentAngle * Math.PI) / 180;
  const sinTheta2 = (n1 * Math.sin(theta1Rad)) / n2;
  const isTIR = sinTheta2 > 1.0;
  const theta2Rad = isTIR ? null : Math.asin(sinTheta2);
  const criticalAngleDeg = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;

  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, W, H);
    if (!view) return;
    drawGraphPaper(view.ctx, W, H);
    if (mode === 'double_slit') {
      drawDoubleSlit(view, { wavelength, slitDistance, screenDistance, fringeSpacingMm });
    } else {
      drawRefraction(view, { theta1: theta1Rad, theta2: theta2Rad, n1, n2 });
    }
  }, [
    mode,
    wavelength,
    slitDistance,
    screenDistance,
    fringeSpacingMm,
    n1,
    n2,
    theta1Rad,
    theta2Rad,
    fontsReady, theme,
    resized,
  ]);

  const modeChoice = (
    <Choice
      label="Experiment"
      value={mode}
      onChange={setMode}
      options={[
        { value: 'double_slit', label: 'Double slit' },
        { value: 'snell', label: 'Refraction' },
      ]}
    />
  );

  if (mode === 'double_slit') {
    return (
      <SimLayout
        title="Double-slit interference"
        intro="Change the wavelength, slit separation or screen distance and watch the bright fringes spread out or close up."
        stage={
          <SimCanvas
            ref={canvasRef}
            width={W}
            height={H}
            label={`Light passing through two slits and overlapping on a screen, which shows bright fringes ${fringeSpacingMm.toFixed(2)} mm apart and a graph of their intensity.`}
          />
        }
        actions={modeChoice}
        readouts={
          <Readouts
            items={[
              { label: 'Fringe spacing', value: `${fringeSpacingMm.toFixed(2)} mm` },
              { label: 'Wavelength', value: `${wavelength} nm` },
              { label: 'Height of screen shown', value: `${SCREEN_MM} mm` },
            ]}
          />
        }
        controls={
          <>
            <div>
              <Slider
                label={
                  <>
                    Wavelength <MathTex math="\lambda" />
                  </>
                }
                display={`${wavelength} nm`}
                min={400}
                max={700}
                step={1}
                value={wavelength}
                onChange={setWavelength}
              />
              <div
                aria-hidden="true"
                className="h-3 border border-edge"
                style={{ background: `rgb(${nmToRgb(wavelength).join(', ')})` }}
              />
            </div>
            <Slider
              label={
                <>
                  Slit separation <MathTex math="a" />
                </>
              }
              display={`${slitDistance.toFixed(2)} mm`}
              min={0.1}
              max={0.8}
              step={0.02}
              value={slitDistance}
              onChange={setSlitDistance}
            />
            <Slider
              label={
                <>
                  Distance to screen <MathTex math="D" />
                </>
              }
              display={`${screenDistance.toFixed(2)} m`}
              min={0.5}
              max={3}
              step={0.1}
              value={screenDistance}
              onChange={setScreenDistance}
              hint="The slits and waves are not drawn to scale. The fringes are."
            />
          </>
        }
        notes={
          <>
            <Note title="Fringe spacing">
              <MathTex block math="\lambda = \frac{ax}{D} \implies x = \frac{\lambda D}{a}" />
              <p className="text-pencil">
                A longer wavelength or a more distant screen spreads the fringes. Slits further apart bring them closer
                together.
              </p>
            </Note>
            <Note title="Where the bright fringes fall">
              <MathTex block math="\text{path difference} = n\lambda" />
              <p className="text-pencil">
                Waves from the two slits arrive in phase there and add up. Halfway between, they arrive in antiphase and
                cancel.
              </p>
            </Note>
          </>
        }
      />
    );
  }

  return (
    <SimLayout
      title="Refraction at a boundary"
      intro="Make medium 1 the denser one, then increase the angle of incidence until no light gets through."
      stage={
        <SimCanvas
          ref={canvasRef}
          width={W}
          height={H}
          label={
            theta2Rad === null
              ? `A ray meeting a boundary at ${incidentAngle}° to the normal and reflecting completely.`
              : `A ray meeting a boundary at ${incidentAngle}° to the normal and refracting at ${((theta2Rad * 180) / Math.PI).toFixed(1)}°, with a weak reflected ray.`
          }
        />
      }
      actions={modeChoice}
      readouts={
        <Readouts
          items={[
            {
              label: 'Angle of refraction',
              value: theta2Rad === null ? 'No refracted ray' : `${((theta2Rad * 180) / Math.PI).toFixed(1)}°`,
            },
            {
              label: 'Critical angle',
              value: criticalAngleDeg === null ? 'None' : `${criticalAngleDeg.toFixed(1)}°`,
            },
            {
              label: 'What happens',
              value:
                theta2Rad === null
                  ? 'Total internal reflection'
                  : incidentAngle === 0 || n1 === n2
                    ? 'Passes straight through'
                    : n2 > n1
                      ? 'Bends towards the normal'
                      : 'Bends away from the normal',
            },
          ]}
        />
      }
      controls={
        <>
          <Slider
            label={
              <>
                Angle of incidence <MathTex math="\theta_1" />
              </>
            }
            display={`${incidentAngle}°`}
            min={0}
            max={85}
            step={1}
            value={incidentAngle}
            onChange={setIncidentAngle}
          />
          <Slider
            label={
              <>
                Medium 1 index <MathTex math="n_1" />
              </>
            }
            display={n1.toFixed(2)}
            min={1}
            max={2.5}
            step={0.05}
            value={n1}
            onChange={setN1}
          />
          <Slider
            label={
              <>
                Medium 2 index <MathTex math="n_2" />
              </>
            }
            display={n2.toFixed(2)}
            min={1}
            max={2.5}
            step={0.05}
            value={n2}
            onChange={setN2}
          />
        </>
      }
      notes={
        <>
          <Note title="Snell's law">
            <MathTex block math="n_1\sin\theta_1 = n_2\sin\theta_2" />
            <p className="text-pencil">Both angles are measured from the normal, not from the boundary.</p>
          </Note>
          <Note title="Critical angle">
            <MathTex block math="\sin\theta_c = \frac{n_2}{n_1} \qquad (n_1 > n_2)" />
            <p className="text-pencil">
              Beyond this angle there is no refracted ray, so all of the light reflects. It happens only when light
              starts in the denser medium.
            </p>
          </Note>
        </>
      }
    />
  );
};
