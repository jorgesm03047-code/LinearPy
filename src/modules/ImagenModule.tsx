import { useEffect, useRef, useState } from 'react';
import { DEFAULT_IMAGE, type ImageState } from '../core/exercise';
import { composeLab, m2Latex } from '../core/transformations';
import { Note, Result, Workbench } from '../components/ui/Workspace';

const SIZE = 420;

function drawSample(context: CanvasRenderingContext2D) {
  context.fillStyle = '#e0eaf0';
  context.fillRect(-104, -76, 208, 152);
  context.strokeStyle = '#91abba';
  context.lineWidth = 2;
  for (let x = -78; x <= 78; x += 26) {
    context.beginPath();
    context.moveTo(x, -76);
    context.lineTo(x, 76);
    context.stroke();
  }
  for (let y = -52; y <= 52; y += 26) {
    context.beginPath();
    context.moveTo(-104, y);
    context.lineTo(104, y);
    context.stroke();
  }
  context.fillStyle = '#145779';
  context.beginPath();
  context.moveTo(-80, 53);
  context.lineTo(-19, -24);
  context.lineTo(18, 19);
  context.lineTo(44, -12);
  context.lineTo(81, 53);
  context.fill();
  context.fillStyle = '#dc8307';
  context.beginPath();
  context.arc(44, -36, 15, 0, Math.PI * 2);
  context.fill();
}

function ImagePreview({
  image,
  state,
  title,
}: {
  image: HTMLImageElement | null;
  state: ImageState;
  title: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    const transform = composeLab({
      angle: state.angle,
      scaleX: state.scale,
      scaleY: state.scale,
      reflect: false,
      shearX: 0,
      shearY: 0,
    }).T;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#f4f7f9';
    context.fillRect(0, 0, SIZE, SIZE);
    context.strokeStyle = '#c9d7df';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, SIZE / 2);
    context.lineTo(SIZE, SIZE / 2);
    context.moveTo(SIZE / 2, 0);
    context.lineTo(SIZE / 2, SIZE);
    context.stroke();
    context.setTransform(
      transform[0][0],
      -transform[1][0],
      -transform[0][1],
      transform[1][1],
      SIZE / 2,
      SIZE / 2,
    );
    if (state.scale === 0) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.fillStyle = '#145779';
      context.beginPath();
      context.arc(SIZE / 2, SIZE / 2, 4, 0, 2 * Math.PI);
      context.fill();
      return;
    }
    if (image) {
      const ratio = 205 / Math.max(image.naturalWidth, image.naturalHeight);
      const width = ratio * image.naturalWidth;
      const height = ratio * image.naturalHeight;
      context.drawImage(image, -width / 2, -height / 2, width, height);
    } else drawSample(context);
  }, [image, state.angle, state.scale]);

  return (
    <section>
      <h3>{title}</h3>
      <canvas
        width={SIZE}
        height={SIZE}
        ref={canvas}
        role="img"
        aria-label={`${title}, ${state.angle} grados y escala ${state.scale}`}
      />
    </section>
  );
}

export function ImagenModule({
  state,
  onChange,
}: {
  state: ImageState;
  onChange: (state: ImageState) => void;
}) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [status, setStatus] = useState('');
  const pending = useRef(0);
  useEffect(
    () => () => {
      pending.current++;
    },
    [],
  );
  const loadImage = async (file: File) => {
    const request = ++pending.current;
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      setStatus('Elige una imagen PNG, JPEG o WebP de hasta 10 MB.');
      return;
    }
    setStatus('Abriendo la imagen…');
    const url = URL.createObjectURL(file);
    try {
      const decoded = new Image();
      decoded.src = url;
      await decoded.decode();
      if (request !== pending.current) return;
      setImage(decoded);
      setStatus('Imagen cargada.');
    } catch {
      if (request === pending.current)
        setStatus('No se pudo abrir la imagen. Prueba con otro archivo.');
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  const reset = () => {
    pending.current++;
    setImage(null);
    setStatus('');
    onChange(DEFAULT_IMAGE);
  };
  const lab = composeLab({
    angle: state.angle,
    scaleX: state.scale,
    scaleY: state.scale,
    reflect: false,
    shearX: 0,
    shearY: 0,
  });
  return (
    <Workbench>
      <aside className="editor-panel">
        <div className="panel-heading">
          <h2>Rotación y escala</h2>
          <button type="button" className="text-button" onClick={reset}>
            Restablecer
          </button>
        </div>
        <label className="control-label image-file">
          Usa una imagen de tu dispositivo
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) void loadImage(file);
              event.currentTarget.value = '';
            }}
          />
        </label>
        {status && (
          <p role="status" className="input-hint">
            {status}
          </p>
        )}
        <div className="slider-list">
          <label className="slider-control" htmlFor="image-angle">
            <span>
              Rotación <output aria-hidden="true">{state.angle}°</output>
            </span>
            <input
              id="image-angle"
              type="range"
              min={-180}
              max={180}
              value={state.angle}
              onChange={(e) => onChange({ ...state, angle: Number(e.target.value) })}
            />
          </label>
          <label className="slider-control" htmlFor="image-scale">
            <span>
              Escala <output aria-hidden="true">{state.scale}</output>
            </span>
            <input
              id="image-scale"
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={state.scale}
              onChange={(e) => onChange({ ...state, scale: Number(e.target.value) })}
            />
          </label>
        </div>
        <Note>
          La rotación positiva es antihoraria. El enlace guarda los controles. Tu imagen permanece
          en este dispositivo.
        </Note>
      </aside>
      <div className="results-column">
        <div className="image-comparison">
          <ImagePreview image={image} title="Imagen original" state={{ angle: 0, scale: 1 }} />
          <ImagePreview image={image} title="Imagen transformada" state={state} />
        </div>
        <Result
          label="Matriz de la rotación y escala"
          math={`T = s\\begin{pmatrix}\\cos\\theta & -\\sin\\theta\\\\\\sin\\theta & \\cos\\theta\\end{pmatrix} \\approx ${m2Latex(lab.T)}`}
        >
          <p>
            {state.scale === 0
              ? 'La escala cero lleva todos los puntos al origen.'
              : 'La matriz numérica se muestra redondeada.'}
          </p>
        </Result>
      </div>
    </Workbench>
  );
}
