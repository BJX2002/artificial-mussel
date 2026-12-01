(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const copy = {
    "zh-Hant": {home:"← 主遊戲",prototype:"打撈試玩",eyebrow:"八星期後 · 回收任務",title:"把海洋線索帶回家",help:"左右移動，對準人工青口，再放下吊鉤。",drop:"放下吊鉤 ↓",reset:"重新開始",tip:"方向鍵移動 · 空白鍵放下 · 也可以點海面移動",ready:"對準發光的人工青口",miss:"差一點！移近一點，再試一次。",caught:"回收成功！裡面的線索一起帶回來了。",busy:"正在回收……",resultTitle:"三隻人工青口，安全回到船上！",resultBody:"它們留在海中八星期。現在把收集材料交給實驗室，才能知道留下了甚麼。",analyse:"交給實驗室分析 →",analysing:"實驗室正在量度……",finding:"本次教學結果：A 較高、B 中等、C 較低。這是累積線索的比較，還不能證明污染來源。",done:"分析完成 ✓",sample:"樣本",levels:["較高","中等","較低"]},
    "zh-Hans": {home:"← 主游戏",prototype:"打捞试玩",eyebrow:"八星期后 · 回收任务",title:"把海洋线索带回家",help:"左右移动，对准人工青口，再放下吊钩。",drop:"放下吊钩 ↓",reset:"重新开始",tip:"方向键移动 · 空格键放下 · 也可以点海面移动",ready:"对准发光的人工青口",miss:"差一点！移近一点，再试一次。",caught:"回收成功！里面的线索一起带回来了。",busy:"正在回收……",resultTitle:"三只人工青口，安全回到船上！",resultBody:"它们留在海中八星期。现在把收集材料交给实验室，才能知道留下了什么。",analyse:"交给实验室分析 →",analysing:"实验室正在量度……",finding:"本次教学结果：A 较高、B 中等、C 较低。这是累积线索的比较，还不能证明污染来源。",done:"分析完成 ✓",sample:"样本",levels:["较高","中等","较低"]},
    en: {home:"← Main game",prototype:"Retrieval prototype",eyebrow:"EIGHT WEEKS LATER · RETRIEVAL",title:"Bring the ocean clues home",help:"Move sideways, line up with a device, then lower the hook.",drop:"Lower hook ↓",reset:"Start again",tip:"Arrow keys to move · Space to lower · Or tap the sea to move",ready:"Line up with a glowing Artificial Mussel",miss:"Nearly! Move closer and try again.",caught:"Retrieved! Its collected clues are coming back too.",busy:"Retrieving…",resultTitle:"Three Artificial Mussels safely aboard!",resultBody:"They stayed in the sea for eight weeks. The laboratory must now measure the collection material to reveal the clues.",analyse:"Send to the laboratory →",analysing:"The laboratory is measuring…",finding:"Teaching results: A is higher, B medium, C lower. These accumulated clues do not prove a pollution source.",done:"Analysis complete ✓",sample:"Sample",levels:["Higher","Medium","Lower"]}
  };
  let lang="zh-Hant", x=.5, depth=.16, phase="ready", caught=-1, recovered=[], message="ready", held=0, elapsed=0, lab="sealed", labTimer=null, last=0;
  const params=new URLSearchParams(location.search), embedded=params.get("embedded")==="1";
  const mark=params.get("mark")||"◎";
  let sites=[];
  try { const parsed=JSON.parse(params.get("sites")||"[]");if(Array.isArray(parsed))sites=parsed.slice(0,3).map(String); } catch (_) {}
  if(copy[params.get("lang")])lang=params.get("lang");
  if(embedded)document.body.classList.add("embedded");
  const targets=[{x:.23,y:.72},{x:.51,y:.8},{x:.78,y:.65}];
  const canvas=$("sea"), ctx=canvas.getContext("2d");
  function render() {
    const c=copy[lang]; document.documentElement.lang=lang;canvas.setAttribute("aria-label",c.help);
    for(const id of ["home","prototype","eyebrow","title","help","reset","tip"]) $(id).textContent=c[id];
    $("drop").textContent=phase==="ready"?c.drop:c.busy;$("drop").disabled=phase!=="ready"||recovered.length===3;
    $("left").disabled=$("right").disabled=phase!=="ready"||recovered.length===3;
    $("left").setAttribute("aria-label",lang==="en"?"Move left":"←");$("right").setAttribute("aria-label",lang==="en"?"Move right":"→");
    $("count").textContent=recovered.length+" / 3";$("feedback").textContent=c[message];
    document.body.classList.toggle("retrieved",recovered.length===3);
    $("result").hidden=recovered.length!==3;$("result-title").textContent=c.resultTitle;$("result-body").textContent=c.resultBody;
    $("samples").replaceChildren(...targets.map((_,i)=>{const el=document.createElement("span");el.textContent=(sites[i]||c.sample+" "+String.fromCharCode(65+i))+(embedded?" · "+(lang==="en"?"Awaiting analysis":lang==="zh-Hans"?"等待分析":"等待分析"):lab==="done"?" · "+c.levels[i]:" ✓");return el;}));
    $("analyse").textContent=lab==="sealed"?c.analyse:lab==="running"?c.analysing:c.done;$("analyse").disabled=lab!=="sealed";$("finding").textContent=lab==="done"?c.finding:"";
    document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===lang)));
  }
  function move(delta) {if(phase==="ready"&&recovered.length<3)x=Math.max(.09,Math.min(.91,x+delta));}
  function drop() {if(phase!=="ready"||recovered.length===3)return;held=0;caught=targets.findIndex((t,i)=>!recovered.includes(i)&&Math.abs(t.x-x)<.065);phase="down";message="busy";render();}
  function reset(){clearTimeout(labTimer);x=.5;depth=.16;phase="ready";caught=-1;recovered=[];message="ready";held=0;lab="sealed";render();}
  function device(px,py,label,glow) {
    ctx.save();ctx.translate(px,py);ctx.shadowColor="#ffe18b";ctx.shadowBlur=glow?18:0;
    ctx.fillStyle="#e3f9ec";ctx.strokeStyle="#07455b";ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(-34,-15,68,30,12);ctx.fill();ctx.stroke();
    ctx.fillStyle="#179fa7";ctx.fillRect(-17,-9,34,18);ctx.shadowBlur=0;ctx.fillStyle="#073e55";ctx.font="bold 17px system-ui";ctx.textAlign="center";ctx.fillText(embedded?mark:label,0,6);ctx.restore();
  }
  function frame(time) {
    const dt=Math.min(.04,(time-last)/1000||0);last=time;elapsed+=dt;move(held*dt*.35);
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=window.devicePixelRatio||1;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,"#bcece8");grad.addColorStop(.17,"#61c6cd");grad.addColorStop(.18,"#269eb2");grad.addColorStop(1,"#075c79");ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#c6ffff66";ctx.lineWidth=2;for(let i=0;i<5;i++){const y=h*(.25+i*.14);ctx.beginPath();for(let j=0;j<=w;j+=10){const yy=y+Math.sin(j/75+elapsed)*4;j?ctx.lineTo(j,yy):ctx.moveTo(j,yy);}ctx.stroke();}
    if(phase==="down"){depth+=dt*.42;if(depth>=(caught>=0?targets[caught].y:.87)){phase="up";}}
    if(phase==="up"){depth-=dt*.48;if(depth<=.16){depth=.16;phase="ready";if(caught>=0){recovered.push(caught);message="caught";}else message="miss";caught=-1;render();if(recovered.length===3)$("result").scrollIntoView({behavior:"smooth",block:"nearest"});}}
    targets.forEach((t,i)=>{if(recovered.includes(i)||(phase==="up"&&caught===i))return;ctx.strokeStyle="#ffe6a6";ctx.lineWidth=2;ctx.beginPath();ctx.arc(t.x*w,t.y*h,43+Math.sin(elapsed*2)*2,0,Math.PI*2);ctx.stroke();device(t.x*w,t.y*h,String.fromCharCode(65+i),true);});
    if(embedded){ctx.font="bold 16px system-ui";ctx.textAlign="center";ctx.fillStyle="#fff8d9";targets.forEach((t,i)=>{if(!recovered.includes(i))ctx.fillText(sites[i]||String.fromCharCode(65+i),t.x*w,t.y*h+40);});}
    ctx.strokeStyle="#fff5bf70";ctx.setLineDash([5,9]);ctx.beginPath();ctx.moveTo(x*w,h*.19);ctx.lineTo(x*w,h*.88);ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle="#fff4c5";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x*w,h*.14);ctx.lineTo(x*w,depth*h);ctx.stroke();ctx.beginPath();ctx.arc(x*w+7,depth*h,9,0,Math.PI);ctx.stroke();
    if(phase==="up"&&caught>=0)device(x*w,depth*h+14,String.fromCharCode(65+caught),false);
    ctx.fillStyle="#fff9df";ctx.beginPath();ctx.moveTo(x*w-48,h*.13);ctx.lineTo(x*w+48,h*.13);ctx.lineTo(x*w+32,h*.19);ctx.lineTo(x*w-30,h*.19);ctx.closePath();ctx.fill();ctx.fillStyle="#ffbd54";ctx.fillRect(x*w-20,h*.07,35,h*.06);
    recovered.forEach((id,i)=>{ctx.fillStyle="#ffdf88";ctx.font="bold 16px system-ui";ctx.fillText(String.fromCharCode(65+id),20+i*30,28);});
    requestAnimationFrame(frame);
  }
  for(const [id,dir] of [["left",-1],["right",1]]){$(id).addEventListener("pointerdown",e=>{held=dir;move(dir*.025);e.currentTarget.setPointerCapture(e.pointerId);});$(id).addEventListener("pointerup",()=>held=0);$(id).addEventListener("pointercancel",()=>held=0);$(id).addEventListener("click",e=>{if(e.detail===0)move(dir*.04);});}
  canvas.addEventListener("pointerdown",e=>{if(phase==="ready"&&recovered.length<3){const r=canvas.getBoundingClientRect();x=Math.max(.09,Math.min(.91,(e.clientX-r.left)/r.width));}});
  document.addEventListener("keydown",e=>{if(e.target.closest("nav,a")||e.target.id==="reset"||e.target.id==="analyse")return;if(["ArrowLeft","ArrowRight"," "].includes(e.key)){e.preventDefault();if(e.key===" "){if(!e.repeat)drop();}else held=e.key==="ArrowLeft"?-1:1;}});
  document.addEventListener("keyup",()=>held=0);window.addEventListener("blur",()=>held=0);
  $("drop").addEventListener("click",drop);$("reset").addEventListener("click",reset);
  $("analyse").addEventListener("click",()=>{if(lab!=="sealed")return;if(embedded){if(recovered.length===3)parent.postMessage({type:"mussel-retrieved"},location.origin);return;}lab="running";render();labTimer=setTimeout(()=>{lab="done";render();},1800);});
  document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>{lang=b.dataset.lang;render();}));
  render();requestAnimationFrame(frame);
})();
