import React, { useId } from 'react';
import { Pause, Play, Search } from 'lucide-react';

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

/** Page title, one or two sentences on what the page is for, and an optional live figure on the right. */
export const PageHeader: React.FC<{
  title: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}> = ({ title, children, aside }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
    <div className="max-w-[65ch]">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {children && <p className="mt-2 text-pencil">{children}</p>}
    </div>
    {aside && <div className="tabular-nums">{aside}</div>}
  </header>
);

/** A sheet of exam paper. Do not nest sheets: divide a sheet's content with space and rules. */
export const Sheet: React.FC<{
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
  as?: 'section' | 'div' | 'article' | 'aside';
}> = ({ children, className, padded = true, as: Tag = 'section' }) => (
  <Tag
    className={cx(
      'rounded-[3px] border border-rule bg-paper',
      padded && 'px-5 py-6 sm:px-8 sm:py-8',
      className
    )}
  >
    {children}
  </Tag>
);

/** Marks available, set as an exam paper sets them: [2] in the right margin. */
export const Marks: React.FC<{ n: number; className?: string }> = ({ n, className }) => (
  <span className={cx('font-semibold whitespace-nowrap tabular-nums', className)}>
    <span aria-hidden="true">[{n}]</span>
    <span className="sr-only">
      {n} {n === 1 ? 'mark' : 'marks'}
    </span>
  </span>
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'quiet';
};

/** primary: the one main action in view. secondary: other actions. quiet: reveals, resets, links to more. */
export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  className,
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    className={cx(
      'inline-flex min-h-11 items-center justify-center gap-2 rounded-md text-base font-medium transition-colors disabled:opacity-45',
      variant === 'primary' && 'bg-pen px-5 text-white hover:not-disabled:bg-pen-deep',
      variant === 'secondary' &&
        'border border-edge bg-paper px-4 text-ink hover:not-disabled:border-pen hover:not-disabled:text-pen',
      variant === 'quiet' && 'px-1 text-pen underline decoration-1 underline-offset-4 hover:decoration-2',
      className
    )}
    {...rest}
  />
);

/** Pick one of a few options. For more than about five, use Select. */
export function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  hideLabel = false,
}: {
  label: string;
  options: { value: T; label: React.ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  hideLabel?: boolean;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span id={id} className={hideLabel ? 'sr-only' : 'text-sm text-pencil'}>
        {label}
      </span>
      <div className="inline-flex flex-wrap gap-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={cx(
              'min-h-11 rounded-md border px-3.5 text-sm font-medium transition-colors',
              option.value === value
                ? 'border-ink bg-ink text-white'
                : 'border-edge bg-paper text-ink hover:border-pen hover:text-pen'
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export const Select: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}> = ({ label, value, onChange, options, className }) => {
  const id = useId();
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className="mb-1 block text-sm text-pencil">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-md border border-edge bg-paper px-3 text-base"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export const SearchField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}> = ({ label, value, onChange, placeholder, className }) => {
  const id = useId();
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className="mb-1 block text-sm text-pencil">
        {label}
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-pencil"
        />
        <input
          id={id}
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-11 w-full rounded-md border border-edge bg-paper pr-3 pl-9 text-base placeholder:text-pencil"
        />
      </div>
    </div>
  );
};

/** Ruled lines like the answer space on an exam paper. They scroll with the text. */
const RULED_LINES: React.CSSProperties = {
  lineHeight: '2.25rem',
  backgroundImage:
    'linear-gradient(to bottom, transparent 1.8rem, var(--color-rule) 0 calc(1.8rem + 1px), transparent 0)',
  backgroundSize: '100% 2.25rem',
  backgroundAttachment: 'local',
};

/** Where the student writes, in pen blue. Give it a visible <label>. */
export const AnswerBox = React.forwardRef<
  HTMLTextAreaElement,
  Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'className' | 'style'>
>((props, ref) => (
  <textarea
    ref={ref}
    style={RULED_LINES}
    className="block w-full resize-y rounded-md border border-edge bg-paper px-3 text-base text-pen"
    {...props}
  />
));
AnswerBox.displayName = 'AnswerBox';

/** On/off setting, such as showing a line on a graph. `swatch` keys it to a colour on the canvas. */
export const Check: React.FC<{
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  swatch?: string;
}> = ({ label, checked, onChange, swatch }) => (
  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="size-[1.125rem] shrink-0"
    />
    {swatch && <span aria-hidden="true" className="h-[3px] w-5 shrink-0" style={{ background: swatch }} />}
    <span>{label}</span>
  </label>
);

export const Slider: React.FC<{
  label: React.ReactNode;
  /** The value as read out, with its unit: "40 m s⁻¹". */
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  hint?: React.ReactNode;
}> = ({ label, display, value, min, max, step, onChange, hint }) => {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-semibold whitespace-nowrap tabular-nums">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        className="block h-8 w-full"
      />
      {hint && <p className="text-sm text-pencil">{hint}</p>}
    </div>
  );
};

/** Live values beside a simulation. `swatch` ties a value to the arrow or line that shows it. */
export const Readouts: React.FC<{
  items: { label: React.ReactNode; value: React.ReactNode; swatch?: string }[];
}> = ({ items }) => (
  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
    {items.map((item, i) => (
      <div key={i}>
        <dt className="flex items-center gap-2 text-sm text-pencil">
          {item.swatch && (
            <span aria-hidden="true" className="h-[3px] w-4 shrink-0" style={{ background: item.swatch }} />
          )}
          {item.label}
        </dt>
        <dd className="text-lg font-semibold tabular-nums">{item.value}</dd>
      </div>
    ))}
  </dl>
);

export const PlayButton: React.FC<{ playing: boolean; onChange: (playing: boolean) => void }> = ({
  playing,
  onChange,
}) => (
  <Button variant="primary" onClick={() => onChange(!playing)} className="min-w-28">
    {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
    {playing ? 'Pause' : 'Play'}
  </Button>
);

/** Canvas that keeps its proportions at any width. Draw on it through prepareCanvas(). */
export const SimCanvas = React.forwardRef<
  HTMLCanvasElement,
  Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, 'width' | 'height'> & {
    width: number;
    height: number;
    /** What the drawing shows, for people who cannot see it. */
    label: string;
  }
>(({ width, height, label, className, style, ...rest }, ref) => (
  <canvas
    ref={ref}
    role="img"
    aria-label={label}
    className={cx('block w-full', className)}
    style={{ aspectRatio: `${width} / ${height}`, ...style }}
    {...rest}
  />
));
SimCanvas.displayName = 'SimCanvas';

/** Every simulation shares this frame: drawing and live values on the left, controls on the right, physics below. */
export const SimLayout: React.FC<{
  title: string;
  /** One sentence: what to look for or try. */
  intro: React.ReactNode;
  stage: React.ReactNode;
  /** Play, reset and view options, directly under the drawing. */
  actions?: React.ReactNode;
  readouts?: React.ReactNode;
  controls: React.ReactNode;
  /** The physics behind it. Prose and equations, no boxes. */
  notes?: React.ReactNode;
}> = ({ title, intro, stage, actions, readouts, controls, notes }) => (
  <Sheet as="article" padded={false}>
    <div className="px-5 pt-5 pb-4 sm:px-6">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 max-w-[65ch] text-pencil">{intro}</p>
    </div>
    <div className="grid border-t border-rule lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="min-w-0 lg:border-r lg:border-rule">
        <div className="border-b border-rule">{stage}</div>
        {actions && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule px-5 py-3 sm:px-6">
            {actions}
          </div>
        )}
        {readouts && <div className="px-5 py-4 sm:px-6">{readouts}</div>}
      </div>
      <div className="space-y-4 border-t border-rule px-5 py-5 sm:px-6 lg:border-t-0">{controls}</div>
    </div>
    {notes && (
      <div className="grid gap-x-12 gap-y-6 border-t border-rule px-5 py-6 sm:px-6 md:grid-cols-2">{notes}</div>
    )}
  </Sheet>
);

/** One idea in the notes under a simulation: a heading, an equation, a sentence. */
export const Note: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="min-w-0 space-y-2">
    <h3 className="font-semibold">{title}</h3>
    {children}
  </section>
);
