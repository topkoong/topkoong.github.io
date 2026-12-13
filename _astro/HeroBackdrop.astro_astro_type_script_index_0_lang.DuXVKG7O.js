var e=`motion-paused`;function t(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null}function n(){try{return localStorage.getItem(e)===`true`}catch{return!1}}function r(t){try{localStorage.setItem(e,String(t))}catch{}}function i(){let e=document.querySelector(`[data-hero-backdrop]`),i=document.querySelector(`[data-motion-toggle]`),a=e?.querySelector(`canvas`);if(!e||!a)return;let o=window.matchMedia(`(prefers-reduced-motion: reduce)`),s=n(),c=!0,l=0,u=0,d=0;function f(){document.documentElement.dataset.motion=s?`paused`:`running`,i&&(i.setAttribute(`aria-pressed`,String(s)),i.textContent=s?`Play motion`:`Pause motion`)}f(),i?.addEventListener(`click`,()=>{s=!s,r(s),f(),b()});let p=null,m=null;function h(){if(p=a.getContext(`webgl`,{antialias:!1,powerPreference:`low-power`}),!p)return!1;let e=t(p,p.VERTEX_SHADER,`
    attribute vec2 a_position;
    void main() {
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `),n=t(p,p.FRAGMENT_SHADER,`
    precision mediump float;

    uniform vec2 u_resolution;
    uniform float u_time;
    uniform float u_dark;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      // Quintic fade: keeps the lighting free of visible grid creases
      vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      mat2 rotate = mat2(1.6, 1.2, -1.2, 1.6);
      for (int i = 0; i < 3; i++) {
        value += amplitude * noise(p);
        p = rotate * p;
        amplitude *= 0.5;
      }
      return value;
    }

    // Height of the surface at p. q is returned for colouring.
    float surface(vec2 p, float t, out vec2 q) {
      q = vec2(
        fbm(p + vec2(0.0, 0.11 * t)),
        fbm(p + vec2(5.2, 1.3) - vec2(0.09 * t, 0.0))
      );
      vec2 r = vec2(
        fbm(p + 2.6 * q + vec2(1.7, 9.2) + 0.07 * t),
        fbm(p + 2.6 * q + vec2(8.3, 2.8) - 0.06 * t)
      );
      return fbm(p + 3.0 * r);
    }

    void main() {
      vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
      p *= 0.72;

      vec2 q;
      vec2 unused;
      float h = surface(p, u_time, q);

      // Light the surface from its slope for a gentle sense of depth
      float e = 0.03;
      float hx = surface(p + vec2(e, 0.0), u_time, unused) - h;
      float hy = surface(p + vec2(0.0, e), u_time, unused) - h;
      vec3 normal = normalize(vec3(-hx, -hy, e * 1.6));
      vec3 light = normalize(vec3(0.45, 0.6, 0.66));
      float diffuse = clamp(dot(normal, light), 0.0, 1.0);
      float highlight = pow(diffuse, 10.0);

      // Aurora palette: indigo and sky blue, washed with violet and pink
      vec3 indigo = vec3(0.31, 0.27, 0.90);
      vec3 sky = vec3(0.22, 0.74, 0.97);
      vec3 violet = vec3(0.55, 0.36, 0.96);
      vec3 pink = vec3(0.93, 0.28, 0.60);
      vec3 tint = mix(indigo, sky, smoothstep(0.32, 0.56, q.x));
      tint = mix(tint, violet, smoothstep(0.36, 0.58, q.y));
      tint = mix(tint, pink, smoothstep(0.46, 0.68, h) * 0.85);

      // How much colour shows through the page background at this point
      float amount = smoothstep(0.2, 0.62, h);

      // Dark theme: colour glows out of the near-black page background
      vec3 darkBase = vec3(0.035, 0.035, 0.043);
      vec3 dark = mix(darkBase, tint * 0.74, amount);
      dark += tint * highlight * 0.14;

      // Light theme: pastel washes on white
      vec3 light2 = mix(vec3(1.0), mix(vec3(1.0), tint, 0.55), amount);
      light2 = mix(light2, vec3(1.0), highlight * 0.35);

      // A little dither hides banding in the smooth gradients
      float dither = (hash(gl_FragCoord.xy) - 0.5) / 255.0 * 2.0;

      gl_FragColor = vec4(mix(light2, dark, u_dark) + dither, 1.0);
    }
  `),r=p.createProgram();if(!e||!n||!r||(p.attachShader(r,e),p.attachShader(r,n),p.linkProgram(r),!p.getProgramParameter(r,p.LINK_STATUS)))return!1;p.useProgram(r);let i=p.createBuffer();p.bindBuffer(p.ARRAY_BUFFER,i),p.bufferData(p.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),p.STATIC_DRAW);let o=p.getAttribLocation(r,`a_position`);return p.enableVertexAttribArray(o),p.vertexAttribPointer(o,2,p.FLOAT,!1,0,0),m={resolution:p.getUniformLocation(r,`u_resolution`),time:p.getUniformLocation(r,`u_time`),dark:p.getUniformLocation(r,`u_dark`)},!0}function g(){let{width:t,height:n}=e.getBoundingClientRect();if(t===0||n===0)return;let r=Math.min(1,Math.sqrt(2e5/(t*n))),i=Math.max(1,Math.round(t*r)),o=Math.max(1,Math.round(n*r));(a.width!==i||a.height!==o)&&(a.width=i,a.height=o)}function _(){if(!p||!m)return;let t=document.documentElement.classList.contains(`dark`);p.viewport(0,0,a.width,a.height),p.uniform2f(m.resolution,a.width,a.height),p.uniform1f(m.time,l*.3),p.uniform1f(m.dark,+!!t),p.drawArrays(p.TRIANGLES,0,3),e.dataset.ready=``}function v(){return!!p&&!s&&c&&!document.hidden&&!o.matches}function y(e){if(d=0,!v())return;let t=e-u;t>=33.333333333333336&&(l+=Math.min(t,100)/1e3,u=e,_()),d=requestAnimationFrame(y)}function b(){v()?d||=(u=performance.now(),requestAnimationFrame(y)):d&&=(cancelAnimationFrame(d),0)}h()?(l=120,g(),_(),b(),new ResizeObserver(()=>{g(),_()}).observe(e),new IntersectionObserver(e=>{c=e[0]?.isIntersecting??!0,b()}).observe(e),document.addEventListener(`visibilitychange`,b),o.addEventListener(`change`,b),new MutationObserver(_).observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]}),a.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),p=null,b()}),a.addEventListener(`webglcontextrestored`,()=>{h()&&(g(),_(),b())})):p=null}i();