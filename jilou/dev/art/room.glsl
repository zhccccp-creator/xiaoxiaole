/* 屋子：一点透视，z=0 平面和小人一样大（1 格 = 小人高度的 1/2.46） */
float M(V p){ D=1e3; K=V(0); G=0.; ob(p); return D; }
V norR(V p){ vec2 e=vec2(.002,-.002); return normalize(e.xyy*M(p+e.xyy)+e.yyx*M(p+e.yyx)+e.yxy*M(p+e.yxy)+e.xxx*M(p+e.xxx)); }
float shR(V p, V l, float mx, float k){ float t=.05,r=1.; for(int i=0;i<90;i++){ float h=M(p+l*t); r=min(r,k*h/t); t+=clamp(h*.55,.012,.22); if(r<.02||t>mx) break; } return smoothstep(0.,1.,clamp(r,0.,1.)); }
float aoR(V p, V n){ float s=0.,w=1.; for(int i=1;i<6;i++){ float d=.07*float(i); s+=w*(d-M(p+n*d)); w*=.72; } return clamp(1.-1.9*s,0.,1.); }
void main(){
  vec2 u=(gl_FragCoord.xy+off)/R; vec2 w=mix(box.xy,box.zw,u); V q=CAM,d=normalize(V(w,0.)-CAM); float t=(CAM.z-ZN)/-d.z; bool hit=false;
  for(int i=0;i<300;i++){ float h=M(q+d*t); if(h<.0012){hit=true;break;} t+=h*.85; if(t>CAM.z+14.) break; }
  V p=q+d*t; V c=V(0); float al=1.;
  if(!hit){ c=BG(w,d); if(c.x<0.){ o=vec4(0); return; } }
  else { M(p); V k=K; float g=G; V n=norR(p); V em=max(k-1.05,0.); k=min(k,V(1.05)); k*=k; float A=aoR(p,n);
    V Lv=LAMP-p; float dl=length(Lv); V L=Lv/dl; float att=LR*LR/(LR*LR+dl*dl); float wd=dot(n,L),sd=shR(p+n*.05,L,dl-.25,11.);
    c=k*(LC*clamp(wd*.82+.18,0.,1.)*mix(.16,1.,sd)*att+AMB*(.55+.45*n.y)*A+FILL*clamp(dot(n,normalize(V(-.25,.35,1.))),0.,1.)*mix(.5,1.,A));
    V H=normalize(L-d); c+=LC*pow(clamp(dot(n,H),0.,1.),mix(12.,150.,g))*mix(.02,1.1,g*g)*sd*att; float fr=pow(1.-clamp(dot(n,-d),0.,1.),4.); c+=fr*g*.25*AMB*A; c+=em*1.5; }
  float gl=length((w-LAMP.xy-vec2(0,-.1))*vec2(.8,1.)); c+=GLOW*LC*(.06/(gl*gl+.35)+.02*exp(-gl*.7));
  c=c*(2.2*c+.05)/(c*(2.1*c+.62)+.16)*1.06; c=pow(clamp(c,0.,1.),V(1./2.1)); c=mix(V(dot(c,V(.3,.59,.11))),c,1.14); o=vec4(clamp(c,0.,1.),al);
}
