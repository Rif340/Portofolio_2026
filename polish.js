(()=> {
  const s=(t,e=document)=>e.querySelector(t),c=(t,e=document)=>[...e.querySelectorAll(t)],C=matchMedia("(prefers-reduced-motion: reduce)").matches,A=location.search.includes("static"); c('img[loading="lazy"]').forEach(t=> {
    const e=()=>t.classList.add("ok"); t.complete&&t.naturalWidth?e():(t.addEventListener("load",e, {
      once:!0
    }),t.addEventListener("error",e, {
      once:!0
    }))
  }); const E=c("video[data-warm]"); if(E.length&&"IntersectionObserver"in window&&!A) {
    const t=new IntersectionObserver(e=>e.forEach(o=> {
      if(!o.isIntersecting)return; const n=o.target; n.preload="auto"; try {
        n.load()
      }
      catch {
      }
      t.unobserve(n)
    }), {
      rootMargin:"900px 0px"
    }); E.forEach(e=>t.observe(e))
  }
  const L=s('meta[name="theme-color"]'); L&&new MutationObserver(()=> {
    L.content=document.body.classList.contains("on-dark")?"#111111":"#FFFFFF"
  }).observe(document.body, {
    attributes:!0,attributeFilter:["class"]
  }); const p=s("#toast"); let b; const $=t=> {
    p&&(p.textContent=t,p.classList.add("show"),clearTimeout(b),b=setTimeout(()=>p.classList.remove("show"),1800))
  }; c(".copy-mail").forEach(t=>t.addEventListener("click",async()=> {
    const e=t.dataset.copy; try {
      await navigator.clipboard.writeText(e)
    }
    catch {
      const n=document.createElement("textarea"); n.value=e,document.body.appendChild(n),n.select(); try {
        document.execCommand("copy")
      }
      catch {
      }
      n.remove()
    }
    t.classList.add("did"),t.textContent="Copied",$("Email copied. Talk soon."),setTimeout(()=> {
      t.classList.remove("did"),t.textContent="Copy"
    },1600)
  })); const m=s("#pal"),l=s("#palIn"),f=s("#palList"),d=s("#palBtn"); if(!m||!l||!f)return; const x=s("#zenToggle"),r=[]; c(".nav-links a").forEach(t=>r.push( {
    g:"Sections",t:t.textContent.trim(),k:"#",href:t.getAttribute("href"),hint:"section"
  })),c("#index .ilist li a").forEach(t=> {
    const e=s("b",t); e&&r.push( {
      g:"Projects",t:e.textContent.trim(),k:"\u2197",href:t.href,ext:!0,hint:"open"
    })
  }),c('#contact a[href^="http"]').forEach(t=> {
    const e=t.textContent.replace(/[↗\s]+$/,"").trim(); e&&e.length<32&&!r.some(o=>o.t===e)&&r.push( {
      g:"Links",t:e,k:"\u2197",href:t.href,ext:!0,hint:"open"
    })
  }),r.push( {
    g:"Actions",t:"Copy my email",k:"@",hint:"kr07.work@gmail.com",run:()=> {
      const t=s(".copy-mail"); t?t.click():location.assign("mailto:kr07.work@gmail.com")
    }
  }),r.push( {
    g:"Actions",t:"Open the gift (Taste MCP)",k:"\u2726",hint:"for your agent",run:()=> {
      const t=s("#giftBtn"); t&&t.click()
    }
  }),r.push( {
    g:"Actions",t:"Toggle Zen mode",k:"Z",hint:"quiet the canvas",run:()=>x&&x.click()
  }),r.push( {
    g:"Actions",t:"Back to top",k:"\u2191",hint:"beam me up",run:()=> {
      window.__lenis?window.__lenis.scrollTo(0):scrollTo( {
        top:0,behavior:C?"auto":"smooth"
      })
    }
  }); let u=!1,a=0,h=[],g=null; const v=t=>t.replace(/[&<>"]/g,e=>( {
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"
  })[e]),D=(t,e)=> {
    const o=t.t.toLowerCase(); if(!e)return 1; if(o.startsWith(e))return 3; if(o.includes(e))return 2; let n=0; for(const i of o)i===e[n]&&n++; return n===e.length?1:0
  },T=()=> {
    const t=l.value.trim().toLowerCase(); h=r.map(n=>[D(n,t),n]).filter(n=>n[0]>0).sort((n,i)=>i[0]-n[0]).map(n=>n[1]),a=0; let e="",o=""; h.forEach((n,i)=> {
      !t&&n.g!==o&&(o=n.g,e+=`<li class="pal-group" aria-hidden="true">${o}</li>`),e+=`<li role="option" data-i="${i}" class="${i===a?"is-on":""}" aria-selected="${i===a}"><i>${v(n.k)}</i><b>${v(n.t)}</b><small>${v(n.hint)}</small></li>`
    }),f.innerHTML=e||'<li class="pal-empty">Nothing here, but the email always works.</li>'
  },w=()=> {
    c("li[data-i]",f).forEach(t=> {
      const e=+t.dataset.i===a; t.classList.toggle("is-on",e),t.setAttribute("aria-selected",e),e&&t.scrollIntoView( {
        block:"nearest"
      })
    })
  },_=t=> {
    if(!t)return; if(k(),t.run)return t.run(); if(t.ext)return window.open(t.href,"_blank","noopener"); const e=s(`.nav-links a[href="${t.href}"]`); e?e.click():location.hash=t.href
  },y=()=> {
    u||(u=!0,g=document.activeElement,m.hidden=!1,document.documentElement.classList.add("pal-open"),window.__lenis&&window.__lenis.stop(),l.value="",T(),setTimeout(()=>l.focus( {
      preventScroll:!0
    }),10),d&&d.setAttribute("aria-expanded","true"))
  },k=()=> {
    u&&(u=!1,m.hidden=!0,document.documentElement.classList.remove("pal-open"),window.__lenis&&window.__lenis.start(),d&&d.setAttribute("aria-expanded","false"),g&&g.focus&&g.focus( {
      preventScroll:!0
    }))
  }; d&&d.addEventListener("click",y),c("[data-pal-close]",m).forEach(t=>t.addEventListener("click",k)),l.addEventListener("input",T),f.addEventListener("mousemove",t=> {
    const e=t.target.closest("li[data-i]"); e&&+e.dataset.i!==a&&(a=+e.dataset.i,w())
  }),f.addEventListener("click",t=> {
    const e=t.target.closest("li[data-i]"); e&&_(h[+e.dataset.i])
  }),addEventListener("keydown",t=> {
    const e=/^(INPUT|TEXTAREA|SELECT)$/.test(t.target.tagName||"")&&t.target!==l; if((t.metaKey||t.ctrlKey)&&t.key.toLowerCase()==="k") {
      t.preventDefault(),u?k():y(); return
    }
    if(!u) {
      t.key==="/"&&!e&&!t.metaKey&&!t.ctrlKey&&!t.altKey&&(t.preventDefault(),y()); return
    }
    t.key==="Escape"?(t.preventDefault(),k()):t.key==="ArrowDown"?(t.preventDefault(),a=Math.min(h.length-1,a+1),w()):t.key==="ArrowUp"?(t.preventDefault(),a=Math.max(0,a-1),w()):t.key==="Enter"?(t.preventDefault(),_(h[a])):t.key==="Tab"&&(t.preventDefault(),l.focus()),t.stopPropagation()
  },!0)
})();
