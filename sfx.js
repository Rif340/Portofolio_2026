(()=> {
  const p=(e,t=document)=>t.querySelector(e),_=(e,t=document)=>[...t.querySelectorAll(e)],f=p("#sfxBtn"); if(!f||!(window.AudioContext||window.webkitAudioContext)) {
    f&&(f.hidden=!0); return
  }
  let n=null,h=null,l=!1; try {
    l=localStorage.getItem("sfx")==="on"
  }
  catch {
  }
  const a=[261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51],k=()=> {
    if(!n) {
      n=new(window.AudioContext||window.webkitAudioContext),h=n.createGain(),h.gain.value=.55; const e=n.createDynamicsCompressor(); e.threshold.value=-18,e.ratio.value=4,h.connect(e).connect(n.destination)
    }
    n.state==="suspended"&&n.resume()
  },E=()=>l&&n&&n.state==="running"&&!document.hidden,r=(e, {
    dur:t=.18,type:c="sine",vol:v=.2,at:L=.005,to:w=null,delay:b=0,pan:u=0
  }= {
  })=> {
    if(!E())return; const s=n.currentTime+b,i=n.createOscillator(),d=n.createGain(); i.type=c,i.frequency.setValueAtTime(e,s),w&&i.frequency.exponentialRampToValueAtTime(w,s+t),d.gain.setValueAtTime(0,s),d.gain.linearRampToValueAtTime(v,s+L),d.gain.exponentialRampToValueAtTime(1e-4,s+t); let y=i.connect(d); if(n.createStereoPanner&&u) {
      const g=n.createStereoPanner(); g.pan.value=u,y=d.connect(g)
    }
    y.connect(h),i.start(s),i.stop(s+t+.02)
  }; let T=null; const m=( {
    dur:e=.12,vol:t=.12,freq:c=2e3,q:v=1,type:L="bandpass",delay:w=0,sweep:b=null
  }= {
  })=> {
    if(!E())return; if(!T) {
      T=n.createBuffer(1,n.sampleRate*.6,n.sampleRate); const y=T.getChannelData(0); for(let g=0; g<y.length; g++)y[g]=Math.random()*2-1
    }
    const u=n.currentTime+w,s=n.createBufferSource(),i=n.createBiquadFilter(),d=n.createGain(); s.buffer=T,i.type=L,i.frequency.setValueAtTime(c,u),i.Q.value=v,b&&i.frequency.exponentialRampToValueAtTime(b,u+e),d.gain.setValueAtTime(0,u),d.gain.linearRampToValueAtTime(t,u+.006),d.gain.exponentialRampToValueAtTime(1e-4,u+e),s.connect(i).connect(d).connect(h),s.start(u),s.stop(u+e+.02)
  },o= {
    tick:()=>r(a[8+Math.floor(Math.random()*3)]*2, {
      dur:.035,type:"triangle",vol:.035
    }),click:()=> {
      r(a[5], {
        dur:.09,type:"triangle",vol:.12,to:a[3]
      }),m( {
        dur:.03,vol:.05,freq:3500
      })
    },on:()=>[0,2,4,7].forEach((e,t)=>r(a[e+3], {
      dur:.35,vol:.12,delay:t*.07,type:"triangle"
    })),squish:()=> {
      r(220, {
        dur:.16,type:"sine",vol:.22,to:520
      }),m( {
        dur:.08,vol:.06,freq:900,q:3
      })
    },sparkle:()=>[0,1,2,3].forEach(e=>r(a[9+e%4], {
      dur:.22,vol:.06,delay:.04+e*.045,pan:e%2?.4:-.4
    })),flick:()=>m( {
      dur:.06,vol:.07,freq:5200,q:.7,type:"highpass"
    }),whoosh:e=> {
      m( {
        dur:.55,vol:.13,freq:e?3200:500,sweep:e?400:3600,q:.8
      }),r(e?a[4]:a[7], {
        dur:.5,vol:.06,to:e?a[0]:a[11]
      })
    },chime:e=> {
      const t=a[e*2%7]; [0,2,4].forEach((c,v)=>r(t*Math.pow(2,c/12*2), {
        dur:.9,vol:.07,delay:v*.09,type:"sine"
      }))
    },ding:()=> {
      r(a[10], {
        dur:.5,vol:.12
      }),r(a[12], {
        dur:.6,vol:.08,delay:.08
      })
    },bell:e=> {
      r(e?196:293.66, {
        dur:1.6,vol:.12
      }),r(e?392:587.33, {
        dur:1.2,vol:.04
      })
    },pen:()=> {
      for(let e=0; e<5; e++)m( {
        dur:.07,vol:.025,freq:2600+Math.random()*1400,q:6,delay:e*.085
      })
    },pop:()=> {
      r(a[2], {
        dur:.12,vol:.16,to:a[9]
      }),m( {
        dur:.05,vol:.05,freq:1800
      })
    }
  }; window.__sfx=o; const C=()=> {
    f.setAttribute("aria-pressed",l),f.setAttribute("aria-label",l?"Turn sound off":"Turn sound on"),f.classList.toggle("is-on",l)
  },V=e=> {
    l=e; try {
      localStorage.setItem("sfx",l?"on":"off")
    }
    catch {
    }
    C(),l&&(k(),setTimeout(o.on,30))
  }; f.addEventListener("click",()=>V(!l)),addEventListener("keydown",e=> {
    e.key.toLowerCase()==="m"&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/input|textarea/i.test(e.target.tagName)&&V(!l)
  }); const S=()=> {
    l&&k()
  }; addEventListener("pointerdown",S, {
    capture:!0,passive:!0
  }),addEventListener("keydown",S, {
    capture:!0
  }),C(); const D=matchMedia("(pointer:fine)").matches; let B=0,M=null; D&&document.addEventListener("pointerover",e=> {
    const t=e.target.closest('a, button, [role="tab"], .dk, .ast'); if(!t||t===M)return; M=t; const c=performance.now(); c-B<70||(B=c,t.classList.contains("dk")?o.flick():t.classList.contains("ast")||o.tick())
  }),document.addEventListener("click",e=> {
    if(!e.target.closest("#sfxBtn")) {
      if(e.target.closest(".ast")) {
        o.squish(),o.sparkle(); return
      }
      if(e.target.closest("[data-copy], .gift-copy")) {
        o.ding(); return
      }
      if(e.target.closest("#giftBtn")) {
        o.pop(),o.sparkle(); return
      }
      e.target.closest("#themeBtn, #zenToggle, .toggle")||e.target.closest('a, button, [role="tab"]')&&o.click()
    }
  },!0),addEventListener("themechange",()=>o.whoosh(document.documentElement.dataset.theme==="dark")); const q=p("#zenToggle"); q&&q.addEventListener("change",()=>o.bell(q.checked)); const x=p("#actTag b"); if(x) {
    let e=""; new MutationObserver(()=> {
      const t=x.textContent; if(t&&t!==e) {
        const c=parseInt((p("#actTag span")|| {
        }).textContent.replace(/\D/g,""),10)||0; e&&o.chime(c),e=t
      }
    }).observe(x, {
      childList:!0,characterData:!0,subtree:!0
    })
  }
  const A=p("#fxHero"); A&&new MutationObserver(()=> {
    A.classList.contains("go")&&setTimeout(o.pen,300)
  }).observe(A, {
    attributes:!0,attributeFilter:["class"]
  }); const R=p("#loader"); R&&R.addEventListener("click",()=> {
    k(),o.whoosh(!1)
  })
})();
