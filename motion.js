// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Bowls land and fill, get eaten down, and a ladle comes round to fill them again
  const kt = [...document.querySelectorAll(".kt")], fl = kt.map((k) => k.querySelector(".fl")), col = fl.map((f) => f.firstChild.getAttribute("fill"));
  function scene(p) {
    const r = part(p, 0.74, 0.98) * 5, now = Math.min(4, Math.floor(r)), rice = part(p, 0.26, 0.34), ro = part(p, 0.36, 0.46), eat = part(p, 0.5, 0.72), back = part(p, 0.74, 0.98);
    kt.forEach((k, i) => {
      const t = part(p, i * 0.025, i * 0.025 + 0.07), f = part(p, 0.12 + i * 0.022, 0.18 + i * 0.022), e = part(p, 0.5 + i * 0.03, 0.62 + i * 0.03), again = Math.min(1, Math.max(0, r - i) * 1.6);
      k.setAttribute("transform", `translate(${k.dataset.x} ${k.dataset.y - (1 - t) * 90}) scale(${1.6 - t * 0.6})`); k.style.opacity = t;
      fl[i].setAttribute("transform", `scale(${f * (1 - e * 0.72 + again * e * 0.72)})`);
    });
    $("rice").setAttribute("transform", `translate(330 330) scale(${rice * (1 - eat * 0.5 + back * 0.5)})`); $("roti").setAttribute("transform", `translate(${236 - (1 - ro) * 400} 420) rotate(${ro * 200}) scale(${1 - eat * 0.35 + back * 0.35})`); $("roti").style.opacity = ro;
    const k = kt[now].dataset, q = r - now, on = p > 0.735 && p < 0.985; $("ladle").setAttribute("transform", `translate(${+k.x + (on ? 0 : 400)} ${k.y - (on ? 0 : 400) - Math.sin(q * Math.PI) * 14}) rotate(${-Math.sin(q * Math.PI) * 26})`); $("ladle").style.opacity = on ? 1 : 0; $("lf").setAttribute("fill", col[now]); $("lf").setAttribute("r", 43 * (1 - q * 0.8));
  }
  const AT = [0, 0.26, 0.5, 0.74]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
