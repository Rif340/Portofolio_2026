(()=> {
  const I=document.documentElement,Q=document.getElementById("bits"); if(!Q)return; if(!I.classList.contains("bits-run")) {
    Q.remove(); return
  }
  window.__bits=1; const Ft=Q.querySelector("canvas"),b=Ft.getContext("2d"),jt=/[?&]hold\b/.test(location.search),m= {
    ripple:300,fly:400,fade:260,hold:160,span:560,dur:260
  }; m.build=m.ripple+120+m.fly; const p=innerWidth,M=innerHeight,F=Math.min(devicePixelRatio||1,2),d=Math.max(8,Math.min(12,Math.round(p/128))),u=Math.round(d*1.42),kt=d*1.12,f=Math.ceil(p/d),E=Math.ceil(M/u),v=f*E,k=(p-f*d)/2,q=(M-E*u)/2,Lt=(n,t)=> {
    n.width=Math.round(p*F),n.height=Math.round(M*F),t.setTransform(F,0,0,F,0,0)
  }; Lt(Ft,b); const ht=document.createElement("canvas"),R=ht.getContext("2d"); Lt(ht,R); const tt=document.createElement("canvas"),et=document.createElement("canvas"); tt.width=et.width=f,tt.height=et.height=E; const nt=new Float32Array(v),ft=new Float32Array(v),ot=new Float32Array(v),$=new Uint8Array(v),U=new Float32Array(v),Bt=new Uint8Array(v),mt=new Float32Array(v),ut=new Float32Array(v),gt=new Float32Array(v),at=new Float32Array(v); for(let n=0; n<v; n++)nt[n]=Math.random(),ft[n]=Math.random(),ot[n]=Math.random(),$[n]=Math.random()<.55?1:0; const _=16,it=_,D=Math.ceil(d*F),W=Math.ceil(u*F),z=document.createElement("canvas"); z.width=D*2,z.height=W*(_+1); const Tt=()=> {
    const n=z.getContext("2d"); n.clearRect(0,0,z.width,z.height),n.textAlign="center",n.textBaseline="middle"; for(let t=0; t<=_; t++) {
      n.font=`${t>_*.5?500:400} ${kt*F}px "JetBrains Mono", ui-monospace, Menlo, monospace`,n.fillStyle=t===it?"#fff":`rgba(255,255,255,${(.18+.82*t/(_-1)).toFixed(3)})`,n.shadowColor=t===it?"rgba(255,214,160,.95)":"transparent",n.shadowBlur=t===it?7*F:0; for(let a=0; a<2; a++)n.fillText(String(a),a*D+D/2,t*W+W/2+.5*F)
    }
  }; Tt(),document.fonts&&document.fonts.load&&document.fonts.load(`500 ${kt}px "JetBrains Mono"`).then(Tt,()=> {
  }); const rt=(n,t,a,c,r,s)=> {
    s===1?n.drawImage(z,t*D,a*W,D,W,c,r,d,u):n.drawImage(z,t*D,a*W,D,W,c-d*(s-1)/2,r-u*(s-1)/2,d*s,u*s)
  },pt=n=>n>=1?_-1:n*(_-1)+.5|0; let G=!1; const Kt=()=> {
    const t=document.createElement("canvas").getContext("2d", {
      willReadFrequently:!0
    }); t.canvas.width=Math.ceil(p*.5),t.canvas.height=Math.ceil(M*.5),t.scale(.5,.5); const a=e=>e.width>1&&e.height>1&&e.bottom>0&&e.top<M&&e.right>0&&e.left<p,c=e=>!e||e==="transparent"||/rgba\([^)]*,\s*0\)$/.test(e),r=(e,o,i,l,h)=> {
      t.beginPath(),t.roundRect?t.roundRect(e,o,i,l,Math.max(0,Math.min(h,l/2,i/2))):t.rect(e,o,i,l)
    },s=document.getElementById("hero"),C=document.querySelector(".nav"); if(!s)return; const B=getComputedStyle(s),A=c(B.backgroundColor)?"#c4432f":B.backgroundColor; t.fillStyle=getComputedStyle(document.body).backgroundColor||"#fff",t.fillRect(0,0,p,M); const g=s.getBoundingClientRect(); if(t.fillStyle=A,t.fillRect(g.left,g.top,g.width,g.height),C) {
      const e=C.getBoundingClientRect(),o=getComputedStyle(C).backgroundColor; a(e)&&!c(o)&&(t.fillStyle=o,t.fillRect(e.left,e.top,e.width,e.height))
    }
    const zt=s.querySelector(".grid-bg"); if(zt) {
      const e=parseFloat(getComputedStyle(zt).backgroundSize)||60; t.strokeStyle="rgba(255,240,225,.12)",t.lineWidth=1,t.beginPath(); for(let o=g.left; o<Math.min(p,g.right); o+=e)t.moveTo(o,Math.max(0,g.top)),t.lineTo(o,Math.min(M,g.bottom)); for(let o=g.top; o<Math.min(M,g.bottom); o+=e)t.moveTo(Math.max(0,g.left),o),t.lineTo(Math.min(p,g.right),o); t.stroke()
    }
    const K=s.querySelector("#canvas img"); if(K&&K.complete&&K.naturalWidth&&location.protocol!=="file:") {
      const e=K.getBoundingClientRect(); if(a(e))try {
        t.drawImage(K,e.left,e.top,e.width,e.height)
      }
      catch {
      }
    }
    document.querySelectorAll(".nav .logo, .nav .pill-btn, .nav .theme-btn, .nav .kbd-btn, .nav .toggle-ui, .nav .menu-btn, #hero .pill, #hero .bubble, #hero .fc span, #hero .dim, #hero .sticky").forEach(e=> {
      const o=e.getBoundingClientRect(); if(!a(o))return; const i=getComputedStyle(e),l=e.classList.contains("logo")?"#0b0b0f":i.backgroundColor; if(c(l))return; const h=parseFloat(i.borderTopLeftRadius)||0,w=i.transform&&i.transform!=="none"?i.transform.match(/-?[\d.e-]+/g):null,y=(w?Math.atan2(+w[1],+w[0]):0)+(parseFloat(i.rotate)||0)*Math.PI/180; if(t.fillStyle=l,Math.abs(y)>.01) {
        const x=e.offsetWidth,S=e.offsetHeight; t.save(),t.translate(o.left+o.width/2,o.top+o.height/2),t.rotate(y),r(-x/2,-S/2,x,S,h),t.fill(),t.restore()
      }
      else r(o.left,o.top,o.width,o.height,h),t.fill()
    }); const $t=s.querySelector(".sel"); if($t) {
      const e=$t.getBoundingClientRect(); a(e)&&(t.strokeStyle="rgba(255,236,220,.55)",t.lineWidth=2,t.strokeRect(e.left,e.top,e.width,e.height))
    }
    const N=s.querySelector("#word"),lt=document.createRange(),Ht=new Map,Nt=e=> {
      let o=Ht.get(e); return o||Ht.set(e,o=getComputedStyle(e)),o
    },Vt=(e,o)=> {
      const i=document.createTreeWalker(e,NodeFilter.SHOW_TEXT); for(let l; l=i.nextNode(); )l.nodeValue.trim()&&!l.parentElement.closest(".vh, svg, script, style")&&o(l)
    }; [C,s].forEach(e=>e&&Vt(e,o=> {
      if(N&&N.contains(o))return; const i=Nt(o.parentElement),l=parseFloat(i.fontSize)||16; lt.selectNodeContents(o),t.fillStyle=i.color,[...lt.getClientRects()].forEach(h=> {
        if(!a(h))return; const w=Math.min(h.height*.62,l*.72); r(h.left,h.top+(h.height-w)/2,h.width,w,w/3),t.fill()
      })
    })),N&&Vt(N,e=> {
      const o=Nt(e.parentElement); lt.selectNodeContents(e); const i=lt.getBoundingClientRect(); if(!a(i))return; t.font=`${o.fontWeight} ${o.fontSize} ${o.fontFamily}`,"letterSpacing"in t&&(t.letterSpacing=o.letterSpacing==="normal"?"0px":o.letterSpacing); const l=t.measureText(e.nodeValue),h=l.fontBoundingBoxAscent||parseFloat(o.fontSize)*.9,w=l.fontBoundingBoxDescent||parseFloat(o.fontSize)*.22; t.save(),t.translate(i.left,i.top+h*i.height/(h+w)),t.scale(i.width/(l.width||i.width),1),t.fillStyle=o.color,t.textBaseline="alphabetic",t.fillText(e.nodeValue,0,0),t.restore()
    }); const V=(()=> {
      t.save(),t.setTransform(1,0,0,1,0,0),t.fillStyle=A,t.fillRect(0,0,1,1); const e=t.getImageData(0,0,1,1).data; return t.restore(),e
    })(),xt=t.getImageData(0,0,t.canvas.width,t.canvas.height).data,Jt=t.canvas.width,te=t.canvas.height,Qt=tt.getContext("2d"),Y=Qt.createImageData(f,E),Ut=et.getContext("2d"),Z=Ut.createImageData(f,E); for(let e=0; e<E; e++)for(let o=0; o<f; o++) {
      const i=Math.max(0,Math.floor((k+o*d)*.5)),l=Math.min(Jt,Math.ceil((k+(o+1)*d)*.5)),h=Math.max(0,Math.floor((q+e*u)*.5)),w=Math.min(te,Math.ceil((q+(e+1)*u)*.5)); let y=0,x=0,S=0,O=0; for(let Rt=h; Rt<w; Rt++)for(let Xt=i,dt=(Rt*Jt+i)*4; Xt<l; Xt++,dt+=4)y+=xt[dt],x+=xt[dt+1],S+=xt[dt+2],O++; O?(y/=O,x/=O,S/=O):(y=V[0],x=V[1],S=V[2]); const T=e*f+o,P=T*4,ne=(y*.3+x*.59+S*.11)/255,ct=Math.min(1,Math.hypot(y-V[0],x-V[1],S-V[2])/140); U[T]=ct<.08&&ft[T]<.22?0:Math.min(1,.2+ct*.8+(ot[T]-.5)*.1),Bt[T]=ct>.35?1:0; const At=.55+.1*ot[T]; Y.data[P]=y*At,Y.data[P+1]=x*At,Y.data[P+2]=S*At,Y.data[P+3]=255; const Et=.28+.4*(1-ne)+.2*ct; Z.data[P]=y+(255-y)*Et,Z.data[P+1]=x+(255-x)*Et,Z.data[P+2]=S+(255-S)*Et,Z.data[P+3]=255
    }
    Qt.putImageData(Y,0,0),Ut.putImageData(Z,0,0); const J=N&&N.getBoundingClientRect(),Gt=J&&a(J),St=Gt?J.left+J.width/2:p/2,Ct=Gt?J.top+J.height/2:M*.42,ee=Math.hypot(Math.max(St,p-St),Math.max(Ct,M-Ct)); for(let e=0; e<E; e++)for(let o=0; o<f; o++) {
      const i=e*f+o,l=k+o*d,h=q+e*u,w=l-St,y=h-Ct,x=Math.hypot(w,y)/ee; gt[i]=x*m.ripple+nt[i]*120,at[i]=x*m.span+nt[i]*80; const S=.5+ot[i]*1.1,O=(ft[i]-.5)*.45,T=Math.random()*Math.PI*2; mt[i]=l+w*S-y*O+Math.cos(T)*50,ut[i]=h+y*S+w*O+Math.sin(T)*50
    }
    G=!0
  }; let It=0,L=0,wt=0,H=-1,qt=m.span,X=m.dur,yt=0,st=!1,Yt=0,bt=!1; const Ot=(n,t)=> {
    H>=0||(H=L,qt=n,X=t,I.classList.add("bits-dec"))
  },Zt=()=> {
    const n=L,t=H>=0?L-H:-1; R.globalCompositeOperation="source-over",R.clearRect(0,0,p,M); for(let a=0; a<E; a++)for(let c=0; c<f; c++) {
      const r=a*f+c,s=k+c*d,C=q+a*u; let B; if(Bt[r]) {
        const A=(n-gt[r])/m.fly; if(A<1) {
          if(A>0) {
            const g=1-Math.pow(1-A,4); rt(R,$[r]^L/50+nt[r]*9&1,pt(U[r]*(.5+.5*A)),mt[r]+(s-mt[r])*g,ut[r]+(C-ut[r])*g,1+(1-g)*1.2)
          }
          B=U[r]*.25
        }
        else B=U[r]
      }
      else B=U[r]*Math.max(.35,Math.min(1,(n-gt[r])/m.fade)); if(t>=0) {
        const A=(t-at[r])/X; if(A>=.3) {
          A<1&&(R.globalAlpha=1-(A-.3)/.7,rt(R,$[r],pt(B),s,C,1),R.globalAlpha=1); continue
        }
        if(A>=0)continue
      }
      B>.03&&rt(R,$[r],pt(B),s,C,1)
    }
    if(R.globalCompositeOperation="source-in",R.imageSmoothingEnabled=!1,R.drawImage(et,k,q,f*d,E*u),b.globalCompositeOperation="source-over",b.clearRect(0,0,p,M),b.imageSmoothingEnabled=!1,b.drawImage(tt,k,q,f*d,E*u),t>=0) {
      b.globalCompositeOperation="destination-out",b.fillStyle="#000"; for(let a=0; a<E; a++) {
        let c=-1; const r=q+a*u; for(let s=0; s<=f; s++) {
          const C=s<f?(t-at[a*f+s])/X:-9; if(C>=1) {
            c<0&&(c=s); continue
          }
          c>=0&&(b.fillRect(k+c*d,r,(s-c)*d,u+.5),c=-1),C>.3&&(b.globalAlpha=(C-.3)/.7,b.fillRect(k+s*d,r,d,u+.5),b.globalAlpha=1)
        }
      }
      b.globalCompositeOperation="source-over"
    }
    if(b.drawImage(ht,0,0,p,M),t>=0)for(let a=0; a<v; a++) {
      const c=(t-at[a])/X; c>=0&&c<.3&&rt(b,$[a],it,k+a%f*d,q+(a/f|0)*u,1)
    }
    if(++Yt&1)for(let a=v*.012; a>0; a--)$[Math.random()*v|0]^=1; return t>=0&&t>qt+80+X
  },Pt=n=> {
    if(L+=wt?Math.min(n-wt,50):16,wt=n,Zt())return j(); yt=requestAnimationFrame(Pt)
  },Mt=()=> {
    if(!(bt||st)) {
      if(!G)return j(); bt=!0,It=performance.now(),I.classList.add("bits-play"),yt=requestAnimationFrame(Pt)
    }
  }; jt&&(window.__bitsAt=n=> {
    L=n; const t=n-m.build-m.hold; t>=0&&(Ot(m.span,m.dur),H=L-t)
  }); let lastW=0; const j=()=> {
    st||(st=!0,cancelAnimationFrame(yt),scrollTo(0,0),document.querySelectorAll("#hero .reveal").forEach(n=>n.classList.add("in")),Q.remove(),I.classList.remove("bits-run","bits-play","bits-dec"),I.classList.add("bits-done"))
  },vt=e=> {
    const now=performance.now();
    if(e&&(e.type==="wheel"||e.type==="touchmove")){
      const gap=now-lastW; lastW=now;
      if(!bt||gap<240||now-It<1400)return;
    } else if(!bt||now-It<700) return;
    st||H>=0||(L=Math.max(L,m.build),Ot(m.span,m.dur),setTimeout(j,1800))
  }; Q.addEventListener("pointerdown",vt),addEventListener("wheel",vt, {
    passive:!0
  }),addEventListener("touchmove",vt, {
    passive:!0
  }),addEventListener("keydown",n=> {
    if(/input|textarea|select/i.test(n.target?.tagName||""))return;
    document.documentElement.classList.contains("bits-run")&&(n.key==="Enter"||n.key===" "||n.key==="Escape"||n.key==="ArrowDown"||n.key==="PageDown")&&(n.preventDefault(),vt())
  }),addEventListener("resize",()=> {
    (Math.abs(innerWidth-p)>40||Math.abs(innerHeight-M)>160)&&j()
  }); const _t=(n,t)=>Promise.race([n,new Promise(a=>setTimeout(a,t))]); new Promise(n=>window.__cssQ?window.__cssQ.push(n):document.readyState==="loading"?document.addEventListener("DOMContentLoaded",n, {
    once:!0
  }):n()).then(()=>_t(document.fonts?document.fonts.ready:0,900)).then(()=> {
    const n=document.querySelector("#canvas img"); return _t(n&&n.decode?n.decode().catch(()=> {
    }):0,900)
  }).then(()=>new Promise(n=>requestAnimationFrame(n))).then(()=> {
    try {
      Kt()
    }
    catch {
      G=!1
    }
    I.classList.contains("cxi-shown")&&Mt()
  }); const Dt=()=> {
    I.classList.contains("cxi-shown")&&(Wt.disconnect(),G?Mt():setTimeout(()=>G?Mt():j(),2000))
  },Wt=new MutationObserver(Dt); Wt.observe(I, {
    attributes:!0,attributeFilter:["class"]
  }),Dt()
})();
