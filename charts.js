/* Série mensal independente dos demais filtros; nenhuma dependência externa. */
const chartState={kind:"expense",item:"__total",start:0,end:null};
function chartMap(m,kind){
  return kind==="revenue"?m.revenues:kind==="detail"?flat(m):groups(m);
}
function chartSeries(kind,item,start,end){
  return months.slice(start,end+1).map(m=>{
    const obj=chartMap(m,kind);
    return {label:m.label,value:item==="__total"?sum(obj):(Object.hasOwn(obj,item)?obj[item]:null)};
  });
}
function renderCharts(host){
  const esc=x=>String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const opts=months.map((m,i)=>'<option value="'+i+'">'+esc(m.label)+'</option>').join("");
  host.innerHTML='<section class="panel"><h2>Explorar série histórica</h2><div class="chart-filters"><label>Variável<select id="chartKind"><option value="expense">Despesa por grupo</option><option value="revenue">Receita</option><option value="detail">Despesa detalhada</option></select></label><label>Item<select id="chartItem"></select></label><label>Mês inicial<select id="chartStart">'+opts+'</select></label><label>Mês final<select id="chartEnd">'+opts+'</select></label></div></section><section class="panel chart-panel"><h2 id="chartTitle"></h2><p id="chartRange"></p><div class="chart-tools"><button type="button" class="action" id="zoomIn" aria-label="Ampliar gráfico">+ Zoom</button><button type="button" class="action" id="zoomOut" aria-label="Reduzir zoom">− Zoom</button><button type="button" class="action" id="zoomReset">Restaurar</button><span class="chart-help">Role o mouse para ampliar ou reduzir. Arraste com o botão esquerdo para navegar.</span></div><div id="chartPlot" class="chart-plot"><svg id="monthlyChart" viewBox="0 0 900 360" role="img" aria-labelledby="chartTitle" tabindex="0"></svg><div id="chartTooltip" class="chart-tooltip" hidden></div></div><p class="chart-note">Meses sem lançamento na rubrica são marcados como não registrados, e não como zero.</p><div id="chartTable"></div></section>';
  const $=id=>document.getElementById(id), kind=$("chartKind"), item=$("chartItem"), start=$("chartStart"),end=$("chartEnd"),svg=$("monthlyChart"),tip=$("chartTooltip");
  if(chartState.end===null)chartState.end=months.length-1;
  kind.value=chartState.kind;start.value=String(chartState.start);end.value=String(chartState.end);
  function items(){
    const keys=[...new Set(months.flatMap(m=>Object.keys(chartMap(m,kind.value))))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
    const total=kind.value==="revenue"?"Todas as receitas":"Todas as despesas";
    item.innerHTML='<option value="__total">'+total+'</option>'+keys.map(k=>'<option value="'+esc(k)+'">'+esc(k)+'</option>').join("");
    item.value=keys.includes(chartState.item)?chartState.item:"__total";
  }
  items();
  let series=[],base={xmin:0,xmax:1,ymin:0,ymax:1},view={...base};
  const W=900,H=360,L=103,R=28,T=24,B=62,PW=W-L-R,PH=H-T-B;
  const X=i=>L+(i-view.xmin)/(view.xmax-view.xmin)*PW,Y=v=>T+PH-(v-view.ymin)/(view.ymax-view.ymin)*PH;
  const fmt=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
  function draw(){
    const span=view.ymax-view.ymin, stepRaw=span/5,pow=10**Math.floor(Math.log10(stepRaw)),step=[1,2,5,10].map(n=>n*pow).find(n=>n>=stepRaw)||pow*10;
    let grid='', marks='', labels='', path='',active=false;
    for(let v=Math.ceil(view.ymin/step)*step;v<=view.ymax+step*1e-8;v+=step){let y=Y(v);grid+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="#e0e9e6"/><text x="'+(L-10)+'" y="'+(y+4)+'" text-anchor="end" class="axis-label">'+fmt(v)+'</text>'}
    let tickEvery=Math.max(1,Math.ceil((view.xmax-view.xmin)/7));
    series.forEach((d,i)=>{
      let x=X(i);
      if(x>=L&&x<=W-R&&i%tickEvery===0) labels+='<text x="'+x+'" y="'+(H-B+25)+'" text-anchor="middle" class="axis-label">'+esc(d.label)+'</text>';
      if(d.value===null){active=false;return;}
      let y=Y(d.value);path+=(active?'L':'M')+x+' '+y+' ';active=true;
      marks+='<circle data-index="'+i+'" cx="'+x+'" cy="'+y+'" r="6" fill="#347278" stroke="#fff" stroke-width="2"><title>'+esc(d.label+' — '+money(d.value))+'</title></circle>';
      if(series.length<=6&&x>=L&&x<=W-R&&y>=T+16&&y<=H-B) marks+='<text x="'+x+'" y="'+(y-12)+'" text-anchor="middle" class="point-label">'+money(d.value)+'</text>';
    });
    svg.innerHTML='<defs><clipPath id="plotClip"><rect x="'+L+'" y="'+T+'" width="'+PW+'" height="'+PH+'"/></clipPath></defs>'+grid+'<line x1="'+L+'" y1="'+(H-B)+'" x2="'+(W-R)+'" y2="'+(H-B)+'" stroke="#9bb6af"/>'+labels+'<g clip-path="url(#plotClip)"><path d="'+path+'" fill="none" stroke="#347278" stroke-width="3" stroke-linejoin="round"/>'+marks+'</g>'+(series.every(d=>d.value===null)?'<text x="450" y="170" text-anchor="middle" class="axis-label">Nenhum lançamento registrado no período.</text>':'');
  }
  function reset(){view={...base};tip.hidden=true;draw()}
  function update(){
    if(+start.value>+end.value)end.value=start.value;
    Object.assign(chartState,{kind:kind.value,item:item.value,start:+start.value,end:+end.value});
    series=chartSeries(chartState.kind,chartState.item,chartState.start,chartState.end);
    const values=series.filter(d=>d.value!==null).map(d=>d.value);let max=Math.max(1,...values),min=Math.min(0,...values);
    base={xmin:-.28,xmax:Math.max(0,series.length-1)+.28,ymin:min,ymax:max*1.2};
    $("chartTitle").textContent=item.selectedOptions[0].textContent;
    $("chartRange").textContent=months[chartState.start].label+" a "+months[chartState.end].label+" · Valores em reais (R$)";
    $("chartTable").innerHTML=tbl(series.map(d=>[d.label,d.value===null?"Não registrado":money(d.value)]),["Mês","Valor"]);
    reset();
  }
  kind.onchange=()=>{chartState.item="__total";items();update()};item.onchange=update;start.onchange=update;end.onchange=()=>{if(+end.value<+start.value)start.value=end.value;update()};
  function zoom(f,ax=.5,ay=.5){
    const sx=view.xmax-view.xmin,sy=view.ymax-view.ymin,bx=base.xmax-base.xmin,by=base.ymax-base.ymin;
    const nx=Math.max(bx*.05,Math.min(bx*4,sx*f)),ny=Math.max(by*.05,Math.min(by*4,sy*f));
    let cx=view.xmin+sx*ax,cy=view.ymin+sy*ay;
    view={xmin:cx-nx*ax,xmax:cx+nx*(1-ax),ymin:cy-ny*ay,ymax:cy+ny*(1-ay)};tip.hidden=true;draw()
  }
  $("zoomIn").onclick=()=>zoom(.75);$("zoomOut").onclick=()=>zoom(1/.75);$("zoomReset").onclick=reset;
  const coords=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
  svg.addEventListener("wheel",e=>{e.preventDefault();let p=coords(e);zoom(e.deltaY<0?.8:1.25,Math.max(0,Math.min(1,(p.x-L)/PW)),Math.max(0,Math.min(1,1-(p.y-T)/PH)))},{passive:false});
  let drag=null;
  svg.addEventListener("pointerdown",e=>{if(e.button!==0)return;drag={p:coords(e),v:{...view},id:e.pointerId,moved:false};svg.setPointerCapture(e.pointerId);tip.hidden=true});
  svg.addEventListener("pointermove",e=>{
    if(drag){const p=coords(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;drag.moved=true;svg.classList.add("dragging");let v=drag.v,xx=dx/PW*(v.xmax-v.xmin),yy=dy/PH*(v.ymax-v.ymin);view={xmin:v.xmin-xx,xmax:v.xmax-xx,ymin:v.ymin+yy,ymax:v.ymax+yy};draw();return;}
    const i=e.target.getAttribute("data-index");if(i!==null){const d=series[+i];tip.textContent=d.label+" · "+money(d.value);tip.hidden=false;}else tip.hidden=true;
  });
  function stop(e){if(!drag)return;if(!drag.moved&&e.type==="pointerup"){let p=coords(e),i=series.findIndex((d,j)=>d.value!==null&&Math.hypot(X(j)-p.x,Y(d.value)-p.y)<16);if(i>=0){tip.textContent=series[i].label+" · "+money(series[i].value);tip.hidden=false}}drag=null;svg.classList.remove("dragging");if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId)}
  svg.addEventListener("pointerup",stop);svg.addEventListener("pointercancel",stop);svg.addEventListener("lostpointercapture",()=>{drag=null;svg.classList.remove("dragging")});svg.addEventListener("pointerleave",()=>{tip.hidden=true});
  svg.addEventListener("keydown",e=>{if(e.key==="+"){e.preventDefault();zoom(.75)}else if(e.key==="-"){e.preventDefault();zoom(1/.75)}else if(e.key==="Home"){e.preventDefault();reset()}else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();const dx=(view.xmax-view.xmin)*.1*(e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0),dy=(view.ymax-view.ymin)*.1*(e.key==="ArrowDown"?-1:e.key==="ArrowUp"?1:0);view={xmin:view.xmin+dx,xmax:view.xmax+dx,ymin:view.ymin+dy,ymax:view.ymax+dy};draw()}});
  update();
}
