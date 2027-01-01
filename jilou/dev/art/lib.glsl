#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform vec4 cam; uniform vec2 off; uniform vec4 box;
#define V vec3
float D; V K; float G; // 距离、颜色、光泽
void a(float d, V c, float g){ if(d<D){D=d;K=c;G=g;} }
void s(float d, V c, float g, float k){ float h=clamp(.5+.5*(D-d)/k,0.,1.); D=mix(D,d,h)-k*h*(1.-h); float t=smoothstep(.35,.65,h); K=mix(K,c,t); G=mix(G,g,t); }
float E(V p, V c, V r){ p-=c; float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float S(V p, V c, float r){ return length(p-c)-r; }
float C(V p, V q, V b, float r){ V u=p-q,v=b-q; return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r; }
float C2(V p, V q, V b, float r, float r2){ V u=p-q,v=b-q; float h=clamp(dot(u,v)/dot(v,v),0.,1.); return (length(u-v*h)-mix(r,r2,h))*.9; }
float B(V p, V c, V b, float r){ V q=abs(p-c)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float Y(V p, V c, float r, float h, float k){ p-=c; vec2 q=vec2(length(p.xz)-r+k,abs(p.y)-h+k); return length(max(q,0.))+min(max(q.x,q.y),0.)-k; }
float Z(V p, V c, float r, float h, float k){ p-=c; return Y(p.xzy,V(0),r,h,k); }
float T(V p, V c, float r, float k){ p-=c; return length(vec2(length(p.xz)-r,p.y))-k; }
float TZ(V p, V c, float r, float k){ return T((p-c).xzy,V(0),r,k); }
float Q(V p, V c, float r1, float r2, float h, float k){ p-=c; float t=clamp((p.y+h)/(2.*h),0.,1.); vec2 q=vec2(length(p.xz)-mix(r1,r2,t)+k,abs(p.y)-h+k); return (length(max(q,0.))+min(max(q.x,q.y),0.)-k)*.8; }
mat2 ro(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
V rx(V p,float a){ p.yz=ro(a)*p.yz; return p; } V ry(V p,float a){ p.xz=ro(a)*p.xz; return p; } V rz(V p,float a){ p.xy=ro(a)*p.xy; return p; }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float h3(V p){ return fract(sin(dot(p,V(127.1,311.7,74.7)))*43758.5453); }
float n3(V p){ V i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+V(1,0,0)),f.x),mix(h3(i+V(0,1,0)),h3(i+V(1,1,0)),f.x),f.y),mix(mix(h3(i+V(0,0,1)),h3(i+V(1,0,1)),f.x),mix(h3(i+V(0,1,1)),h3(i+1.),f.x),f.y),f.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float mx(float a,float b){ return max(a,b); }
