import React, {useEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// 1) Pendulum wave seen from below – balls drift from a line into snakes and back
export const PendulumWave: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const N = 15;
  const colors = ['#FF6B6B', '#FF8E53', '#FFB347', '#FFD93D', '#C5E063', '#6BCB77', '#4DD4AC', '#4DC3FF', '#4D96FF', '#6C7BFF', '#9B72FF', '#C86BFA', '#F06BC8', '#FF6B9A', '#FF7F7F'];
  const top = 260, gapY = 76, amp = 360;
  const pos = (i: number, tt: number) => 540 + amp * Math.cos((2 * Math.PI * tt * (20 + i)) / 40);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #FFF8EE 0%, #F6E4CC 70%, #EBCDA8 100%)'}}>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920">
        {Array.from({length: N}).map((_, i) => {
          const y = top + i * gapY;
          const x = pos(i, t);
          return (
            <g key={i}>
              <line x1={540 - amp} y1={y} x2={540 + amp} y2={y} stroke="rgba(120,80,50,.12)" strokeWidth={4} strokeLinecap="round" />
              {[6, 4, 2].map((k) => <circle key={k} cx={pos(i, t - k / fps)} cy={y} r={30 - k * 2} fill={colors[i]} opacity={0.12 + (6 - k) * 0.04} />)}
              <circle cx={x + 5} cy={y + 8} r={32} fill="rgba(0,0,0,.10)" />
              <circle cx={x} cy={y} r={32} fill={colors[i]} />
              <circle cx={x - 9} cy={y - 11} r={9} fill="rgba(255,255,255,.6)" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// 2) Flowing paint swirl – WebGL domain-warped noise in warm colours
const FRAG = `
precision highp float;
uniform vec2 res; uniform float time;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.02;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/res.y*1.6;
 float t=time*.12;
 vec2 q=vec2(fbm(uv+t),fbm(uv+vec2(5.2,1.3)-t));
 vec2 r=vec2(fbm(uv+3.*q+vec2(1.7,9.2)+.6*t),fbm(uv+3.*q+vec2(8.3,2.8)-.5*t));
 float v=fbm(uv+3.5*r);
 vec3 c1=vec3(1.0,.93,.82), c2=vec3(.98,.55,.25), c3=vec3(.30,.72,.70), c4=vec3(.96,.36,.40);
 vec3 col=mix(c1,c2,smoothstep(.2,.7,v));
 col=mix(col,c3,smoothstep(.45,.9,length(q)*.9));
 col=mix(col,c4,smoothstep(.6,1.,r.x)*.6);
 float bands=.5+.5*sin(v*40.);
 col+=.06*bands;
 gl_FragColor=vec4(col,1.);
}`;
export const PaintSwirl: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{g: WebGLRenderingContext; u: any} | null>(null);
  useEffect(() => {
    const handle = delayRender('gl');
    const c = ref.current!;
    if (!gl.current) {
      const g = c.getContext('webgl', {preserveDrawingBuffer: true})!;
      const sh = (type: number, src: string) => {const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); return s;};
      const p = g.createProgram()!;
      g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
      g.attachShader(p, sh(g.FRAGMENT_SHADER, FRAG));
      g.linkProgram(p); g.useProgram(p);
      const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      const loc = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      gl.current = {g, u: {res: g.getUniformLocation(p, 'res'), time: g.getUniformLocation(p, 'time')}};
    }
    const {g, u} = gl.current;
    g.viewport(0, 0, c.width, c.height);
    g.uniform2f(u.res, c.width, c.height);
    g.uniform1f(u.time, f / fps + 3);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    continueRender(handle);
  }, [f, fps]);
  return <canvas ref={ref} width={540} height={960} style={{width: '100%', height: '100%'}} />;
};

// 3) Letter tiles dropping and snapping into a grid (on-brand satisfying)
const WORDS_TR = ['HUZUR', 'SAKİN', 'KİTAP', 'DENİZ', 'BAHAR', 'KAHVE'];
const WORDS_EN = ['RELAX', 'WORDS', 'SMILE', 'PEACE', 'HAPPY', 'BRAIN'];
export const TileDrop: React.FC<{lang: 'tr' | 'en'}> = ({lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cols = 5, rows = 6, size = 150, gap = 14;
  const gridW = cols * size + (cols - 1) * gap;
  const x0 = (1080 - gridW) / 2, y0 = 760;
  const words = lang === 'tr' ? WORDS_TR : WORDS_EN;
  const per = 5; // frames between tiles
  const total = cols * rows;
  const fullAt = total * per + 15;
  const rowFlash = (r: number) => interpolate(f, [fullAt + r * 6, fullAt + r * 6 + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#FCE9CF 0%,#F2C99A 100%)'}}>
      <div style={{position: 'absolute', left: x0 - 30, top: y0 - 30, width: gridW + 60, height: rows * size + (rows - 1) * gap + 60, borderRadius: 40, background: '#C98F55', boxShadow: 'inset 0 8px 24px rgba(0,0,0,.25)'}} />
      {Array.from({length: total}).map((_, i) => {
        // bottom row fills first
        const r = rows - 1 - Math.floor(i / cols);
        const c = i % cols;
        const s = spring({frame: f - i * per, fps, config: {damping: 11, stiffness: 140, mass: 0.7}});
        const ty = y0 + r * (size + gap);
        const y = interpolate(s, [0, 1], [-260, ty]);
        const flash = rowFlash(rows - 1 - r);
        const bg = flash > 0 ? `rgb(${255 - 150 * flash},${240 - 30 * flash},${220 - 120 * flash})` : '#FFF3DE';
        if (f < i * per) return null;
        return (
          <div key={i} style={{position: 'absolute', left: x0 + c * (size + gap), top: y, width: size, height: size, borderRadius: 26, background: bg, boxShadow: '0 10px 0 #D9B88E, 0 18px 24px rgba(0,0,0,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 90, color: flash > 0.5 ? 'white' : '#4A3426', transform: `scale(${1 + 0.06 * Math.sin(flash * Math.PI)})`}}>
            {[...words[r]][c]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
