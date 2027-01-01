float M(V p){ D=1e3; K=V(0); G=0.; ob(p); return D; }
V nor(V p){ vec2 e=vec2(.0012,-.0012); return normalize(e.xyy*M(p+e.xyy)+e.yyx*M(p+e.yyx)+e.yxy*M(p+e.yxy)+e.xxx*M(p+e.xxx)); }
float sh(V p, V l){ float t=.02,r=1.; for(int i=0;i<44;i++){ float h=M(p+l*t); r=min(r,7.*h/t); t+=clamp(h,.014,.12); if(r<.02||t>2.2) break; } return smoothstep(0.,1.,clamp(r,0.,1.)); }
float ao(V p, V n){ float s=0.,w=1.; for(int i=1;i<6;i++){ float d=.045*float(i); s+=w*(d-M(p+n*d)); w*=.74; } return clamp(1.-2.7*s,0.,1.); }
void main(){
  vec2 u=(gl_FragCoord.xy+off)/R; vec2 w=mix(box.xy,box.zw,u); float e=cam.x,y=cam.y; V f=V(0,-sin(e),-cos(e)),up=V(0,cos(e),-sin(e)); V q=V(1,0,0)*w.x+up*w.y-f*4.; V d=f; q=ry(q,-y); d=ry(d,-y);
  float t=0.; bool hit=false; for(int i=0;i<260;i++){ float h=M(q+d*t); if(h<.0008){hit=true;break;} t+=h*.8; if(t>8.) break; }
  if(!hit){ o=vec4(0); return; } V p=q+d*t; M(p); V k=K; float g=G; V n=nor(p); V em=max(k-1.05,0.); k=min(k,V(1.05)); k*=k;
  V L=normalize(ry(V(-.5,.95,.9),-y)),L2=normalize(ry(V(.95,.3,.35),-y)),L3=normalize(ry(V(.35,.7,-.9),-y)); float A=ao(p,n),wd=dot(n,L),sd=sh(p+n*.012,L);
  float df=clamp(wd*.8+.2,0.,1.)*mix(.22,1.,sd); V c=k*(V(2.05,1.86,1.6)*df+V(.66,.76,.95)*(.5+.5*n.y)*A+V(.62,.36,.24)*clamp(-n.y*.5+.5,0.,1.)*.5*A+V(.42,.46,.62)*clamp(dot(n,L2),0.,1.)*.55*A);
  c+=k*V(.5,.16,.1)*clamp(.25-abs(wd-.02),0.,1.)*.5*mix(.4,1.,A); // 明暗交界处透一点暖光，像软胶
  float fr=pow(1.-clamp(dot(n,-d),0.,1.),3.); V H=normalize(L-d),rf=reflect(d,n); float sp=pow(clamp(dot(n,H),0.,1.),mix(14.,170.,g))*mix(.09,2.2,g*g)*mix(.25,1.,sd);
  float win=smoothstep(.55,.92,rf.y)*g*.3*A; c+=sp+win*V(1.,.98,.95)+fr*(.16+.5*g)*V(.95,.95,1.05)*A*(.4+.6*clamp(n.y+.4,0.,1.))+k*fr*.5+fr*clamp(dot(n,L3),0.,1.)*V(1.,.86,.66)*.9;
  c+=em*1.6; c=c*(2.2*c+.05)/(c*(2.1*c+.62)+.16)*1.06; c=pow(clamp(c,0.,1.),V(1./2.1)); c=mix(V(dot(c,V(.3,.59,.11))),c,1.16); o=vec4(clamp(c,0.,1.),1);
}
