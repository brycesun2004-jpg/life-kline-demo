(() => {
  const NS='http://www.w3.org/2000/svg';
  const labels={core_progress:'核心任务推进',focus_work:'专注投入',creation:'内容沉淀与创作',exercise:'运动',self_management:'主动恢复与管理',review:'复盘与明日规划',distraction:'无意识时间消耗',sleep_debt:'睡眠不足',late_sleep:'晚睡',core_avoidance:'核心任务逃避',state_failure:'状态崩坏未止损',inactive_body:'身体懈怠',record_gap:'记录与复盘断档',major_result:'突破性结果',major_breakdown:'崩盘性事件'};
  let days=[],emptyDays=[],selected=null,range='30';
  const $=id=>document.getElementById(id);
  function svg(name,attrs={}){const element=document.createElementNS(NS,name);for(const [key,value] of Object.entries(attrs))element.setAttribute(key,String(value));return element;}
  function span(text,cls){const element=document.createElement('span');element.textContent=text;if(cls)element.className=cls;return element;}
  function fmt(value){return Number(value).toLocaleString('zh-CN',{maximumFractionDigits:2});}
  function signed(value){return `${Number(value)>0?'+':''}${fmt(value)}`;}
  function niceStep(span){const rough=Math.max(span,1)/4,power=10**Math.floor(Math.log10(rough)),fraction=rough/power;return (fraction<=1?1:fraction<=2?2:fraction<=5?5:10)*power;}
  function visibleDays() {
    if (range === 'all' || !days.length) return days;
    const start = new Date(`${days.at(-1).date}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() - Number(range) + 1);
    const firstDate = start.toISOString().slice(0, 10);
    return days.filter(day => day.date >= firstDate);
  }
  function selectDay(date, focusCandle = false) {
    selected = date;
    renderChart();
    renderDetail();
    const candle = $('life-kline-chart').querySelector('[aria-pressed="true"]');
    if (focusCandle) candle?.focus({ preventScroll: true });
    candle?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function jumpDay(offset, focusCandle = false) {
    const shown = visibleDays();
    const next = shown[shown.findIndex(day => day.date === selected) + offset];
    if (next) selectDay(next.date, focusCandle);
  }
  function gridLine(chart,width,y,label,cls='grid'){chart.append(svg('line',{x1:52,y1:y,x2:width-18,y2:y,class:cls}));if(label!==null){const text=svg('text',{x:10,y:y+3,class:'axis-label'});text.textContent=label;chart.append(text);}}
  function renderChart(){
    const root=$('life-kline-chart');root.replaceChildren();const shown=visibleDays();
    if(!shown.length){root.append(span('还没有已评估的 K 线。每天 05:00 会评估前一天，记录断档也会直接扣分。'));root.style.padding='48px 18px';root.setAttribute('aria-label','暂无人生 K 线记录');$('life-kline-status').textContent=emptyDays.length?`${emptyDays.at(-1).date} 是旧版未评估记录，可重新评估。`:'尚未生成日净值记录。';$('life-kline-detail').hidden=true;return;}
    root.style.padding='0';const spacing=shown.length<=7?40:shown.length<=30?24:18,plotWidth=Math.max(0,(shown.length-1)*spacing),width=Math.max(690,plotWidth+104),startX=(width-plotWidth)/2,top=22,bottom=188,volumeTop=211,volumeBottom=241,candleWidth=shown.length<=30?12:9;
    const min=Math.min(0,...shown.map(day=>Number(day.low))),max=Math.max(0,...shown.map(day=>Number(day.high))),step=niceStep(max-min),floor=Math.floor(min/step)*step,ceiling=Math.max(floor+step,Math.ceil(max/step)*step);
    const y=value=>top+(ceiling-Number(value))/(ceiling-floor)*(bottom-top),vmax=Math.max(1,...shown.map(day=>Number(day.volume)||0));
    const chart=svg('svg',{viewBox:`0 0 ${width} 270`,width,height:270,role:'group','aria-label':'按日期选择蜡烛'});
    const tickCount=Math.round((ceiling-floor)/step);for(let i=0;i<=tickCount;i++){const value=ceiling-step*i;gridLine(chart,width,y(value),fmt(value));}
    if(floor<0&&ceiling>0)gridLine(chart,width,y(0),null,'zero');
    gridLine(chart,width,202,null,'volume-divider');
    const active=shown.find(day=>day.date===selected)||shown.at(-1),activeY=y(active.close);
    chart.append(svg('line',{x1:52,y1:activeY,x2:width-18,y2:activeY,class:'price-guide'}));
    const priceLabel=svg('text',{x:width-22,y:activeY-5,'text-anchor':'end',class:'price-label'});priceLabel.textContent=`收 ${fmt(active.close)}`;chart.append(priceLabel);
    if(shown.length>1){const points=shown.map((day,index)=>`${startX+index*spacing},${y(day.close)}`).join(' ');chart.append(svg('polyline',{points,class:'close-line'}));}
    shown.forEach((day,index)=>{
      const x=startX+index*spacing,op=Number(day.open),cl=Number(day.close),hi=Number(day.high),lo=Number(day.low),colour=cl>op?'up':cl<op?'down':'flat',showLabel=index===0||index===shown.length-1||index%Math.max(1,Math.ceil(shown.length/7))===0;
      if(showLabel)chart.append(svg('line',{x1:x,y1:top,x2:x,y2:volumeBottom,class:'vertical-grid'}));
      const group=svg('g',{class:`${colour}${selected===day.date?' selected':''}`});
      const title=svg('title');title.textContent=`${day.date}  开 ${fmt(op)}  高 ${fmt(hi)}  低 ${fmt(lo)}  收 ${fmt(cl)}  净变化 ${signed(day.delta)}`;group.append(title);
      group.append(svg('line',{x1:x,y1:y(hi),x2:x,y2:y(lo),class:'wick'}));
      group.append(svg('rect',{x:x-candleWidth/2,y:Math.min(y(op),y(cl)),width:candleWidth,height:Math.max(2,Math.abs(y(op)-y(cl))),class:'body'}));
      const volumeHeight=(Number(day.volume)||0)/vmax*(volumeBottom-volumeTop);group.append(svg('rect',{x:x-candleWidth/2,y:volumeBottom-volumeHeight,width:candleWidth,height:volumeHeight,class:'volume'}));
      const isSelected = selected === day.date;
      const hit=svg('rect',{x:x-spacing/2,y:top,width:spacing,height:volumeBottom-top,class:'candle-hit',tabindex:isSelected?0:-1,role:'button','aria-pressed':isSelected,'aria-label':`${day.date}，日净变化 ${signed(day.delta)}，收盘 ${fmt(day.close)}`});
      hit.addEventListener('click', () => selectDay(day.date, document.activeElement === hit));
      hit.addEventListener('keydown', event => {
        if (!['Enter', ' ', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          jumpDay(event.key === 'ArrowLeft' ? -1 : 1, true);
        } else {
          selectDay(day.date, true);
        }
      });
      group.append(hit);chart.append(group);
      if(showLabel){const text=svg('text',{x:x,y:263,'text-anchor':'middle',class:'axis-label'});text.textContent=day.date.slice(5);chart.append(text);}
    });
    root.append(chart);root.setAttribute('aria-label',`人生 K 线：${shown.length} 个有记录的日期，点击蜡烛查看依据`);
    const latestEmpty=emptyDays.at(-1);
    $('life-kline-status').textContent=`${shown[0].date} 至 ${shown.at(-1).date} · ${shown.length} 条演示记录${latestEmpty&&latestEmpty.date>shown.at(-1).date?` · ${latestEmpty.date} 为旧版未评估记录`:''}`;
  }
  function renderDetail(){
    const shown = visibleDays();
    const index = shown.findIndex(day => day.date === selected);
    $('previous-day').disabled = index <= 0;
    $('next-day').disabled = index < 0 || index === shown.length - 1;
    const target=shown[index],root=$('life-kline-detail');root.replaceChildren();root.hidden=!target;if(!target)return;
    const heading=document.createElement('div');heading.className='life-kline-detail-head';heading.append(span(target.date,'date'),span(`开 ${fmt(target.open)} · 高 ${fmt(target.high)} · 低 ${fmt(target.low)} · 收 ${fmt(target.close)}`),span(`净变化 ${signed(target.delta)}`),span('已评估'));root.append(heading);
    const info=document.createElement('p');info.textContent=`投入强度：${target.volume==null?'未记录':fmt(target.volume)} · 规则版本 ${target.score_version}`;root.append(info);
    const unknown=target.unknown||target.missing||[];if(unknown.length){const missing=document.createElement('p');missing.textContent=`未找到直接证据：${unknown.map(key=>labels[key]||key).join('、')}。未知事实不逐项臆测，记录质量已单独计分。`;root.append(missing);}
    for(const [key,label] of [['rise_reason','拉升原因'],['fall_reason','下跌原因'],['key_event','关键事件']]){const note=target.notes?.[key];if(note){const line=document.createElement('p');line.textContent=`${label}：${note}`;root.append(line);}}
    const grid=document.createElement('div');grid.className='life-kline-breakdown';
    for(const [group,sign] of [['positive','+'],['negative','−'],['bonus','+'],['crash','−']])for(const [key,value] of Object.entries(target[group]||{})){
      const article=document.createElement('article');article.className=group==='positive'||group==='bonus'?'positive':'negative';const strong=document.createElement('strong');strong.append(span(labels[key]||key));const amount=document.createElement('b');amount.textContent=value==null?'未记录':`${sign}${fmt(value)}`;strong.append(amount);article.append(strong);
      const evidence=target.evidence?.[key]||[];const small=document.createElement('small');small.textContent=evidence.length?evidence.map(item=>`${item.source||'工作台记录'}：${item.reason||item.quote}`).join('；'):'尚无可核对的来源';article.append(small);grid.append(article);
    }
    root.append(grid);
  }
  function render(){const latest=days.at(-1),latestEmpty=emptyDays.at(-1),missingLatest=latestEmpty&&(!latest||latestEmpty.date>latest.date);$('life-kline-delta').textContent=missingLatest?'—':latest?signed(latest.delta):'—';$('life-kline-delta').className=missingLatest?'':latest?(latest.delta>0?'up':latest.delta<0?'down':''):'';$('life-kline-close').textContent=missingLatest?`${latestEmpty.date} · 旧版未评估`:latest?`${latest.date} · 收盘 ${fmt(latest.close)}`:'等待记录';if(latest&&!selected)selected=latest.date;renderChart();renderDetail();}
  async function refresh(){days=window.LIFE_KLINE_DEMO_DAYS||[];emptyDays=[];render();}
  window.workbenchLifeKlineRefresh=refresh;
  document.addEventListener('DOMContentLoaded', () => {
    const rangeButtons = document.querySelectorAll('[data-kline-range]');
    for (const button of rangeButtons) {
      button.addEventListener('click', () => {
        range = button.dataset.klineRange;
        for (const other of rangeButtons) {
          other.classList.toggle('active', other === button);
          other.setAttribute('aria-pressed', String(other === button));
        }
        const shown = visibleDays();
        const target = shown.find(day => day.date === selected) ?? shown.at(-1);
        selectDay(target?.date);
      });
    }
    $('previous-day').addEventListener('click', () => jumpDay(-1));
    $('next-day').addEventListener('click', () => jumpDay(1));
    refresh();
    const chart = $('life-kline-chart');
    chart.scrollLeft = chart.scrollWidth;
  });
})();
