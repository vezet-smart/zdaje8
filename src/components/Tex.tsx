import katex from 'katex';
import { Fragment, useMemo } from 'react';

type Seg = { t: 'text' | 'inline' | 'display'; v: string };

export function splitTex(src: string): Seg[] {
  const out: Seg[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ t: 'text', v: src.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ t: 'display', v: m[1] });
    else out.push({ t: 'inline', v: m[2] });
    last = re.lastIndex;
  }
  if (last < src.length) out.push({ t: 'text', v: src.slice(last) });
  return out;
}

function renderKatex(tex: string, display: boolean): string {
  return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore' });
}

/** Tekst z wzorami. Zwykły tekst trafia do DOM jako tekst, wzory renderuje KaTeX. */
export function Tex({ children, as = 'span' }: { children: string; as?: 'span' | 'p' | 'div' }) {
  const segs = useMemo(() => splitTex(children), [children]);
  const Tag = as;
  return (
    <Tag>
      {segs.map((s, i) =>
        s.t === 'text' ? (
          <Fragment key={i}>{s.v}</Fragment>
        ) : (
          <span
            key={i}
            className={s.t === 'display' ? 'tex-display' : undefined}
            // KaTeX zwraca bezpieczny HTML z naszego własnego źródła LaTeX.
            dangerouslySetInnerHTML={{ __html: renderKatex(s.v, s.t === 'display') }}
          />
        ),
      )}
    </Tag>
  );
}
