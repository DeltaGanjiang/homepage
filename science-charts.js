/* Native SVG charts: all curves are supplied measurements / fitted components. */
function initEgyptChart() {
  const root=document.querySelector('#phase-story'), data=window.egyptData;
  if(!root||!data)return;
  if(root.dataset.chartReady)return;
  root.dataset.chartReady='true';
  const $=s=>root.querySelector(s), svg=$('#egypt-chart');
  const en=()=>document.documentElement.lang==='en';
  let range='full', selected=-1, background=true, inspected=1000;
  const svgNS='http://www.w3.org/2000/svg';
  const node=(tag,attrs,text)=>{const el=document.createElementNS(svgNS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));if(text!==undefined)el.textContent=text;return el;};
  let visibleRows=[], xScale,yScale,minAngle,maxAngle;
  const phaseButtons=data.phases.map((phase,i)=>{
    const b=document.createElement('button');b.type='button';b.className='phase-data-button';b.style.setProperty('--phase-color',phase.color);b.style.setProperty('--fraction',phase.fraction+'%');
    b.innerHTML=`<span class="phase-data-name"><b>${phase.formula}</b><small></small></span><span class="phase-data-track"><i></i></span><strong>${phase.fraction.toFixed(2)}%</strong>`;
    b.addEventListener('click',()=>{selected=selected===i?-1:i;if(Number($('.phase-story-board').dataset.step)<1)$('[data-story-step="1"]').click();draw();});
    $('#phase-composition').append(b);return b;
  });
  function readout(index){
    inspected=Math.max(0,Math.min(data.rows.length-1,index));
    const r=data.rows[inspected];$('#xrd-angle').value=String(inspected);
    const detail=selected<0?'':` · ${data.phases[selected].formula} ${r[selected+4].toFixed(1)}`;
    $('#xrd-readout').textContent=`2θ ${r[0].toFixed(2)}° · ${en()?'Observed':'实测'} ${r[1].toFixed(1)} · ${en()?'Fit':'拟合'} ${r[2].toFixed(1)} · ΔI ${(r[1]-r[2]).toFixed(1)}${detail}`;
    const cursor=$('#xrd-cursor');cursor.setAttribute('visibility',r[0]>=minAngle&&r[0]<=maxAngle?'visible':'hidden');
    const x=xScale(r[0]);cursor.querySelector('line').setAttribute('x1',x);cursor.querySelector('line').setAttribute('x2',x);cursor.querySelector('circle').setAttribute('cx',x);cursor.querySelector('circle').setAttribute('cy',yScale(r[1]));
  }
  function draw(){
    const step=Number($('.phase-story-board').dataset.step);
    minAngle=range==='detail'?13:data.rows[0][0];maxAngle=range==='detail'?18.2:data.rows.at(-1)[0];
    visibleRows=data.rows.filter(r=>r[0]>=minAngle&&r[0]<=maxAngle);
    const maxY=Math.ceil(Math.max(...visibleRows.map(r=>Math.max(r[1],r[2])))/1000)*1000;
    xScale=x=>64+(x-minAngle)/(maxAngle-minAngle)*672;yScale=y=>258-y/maxY*214;
    const residualMax=Math.max(1,...visibleRows.map(r=>Math.abs(r[1]-r[2])));
    const grid=$('#xrd-grid'),labels=$('#xrd-labels'),traces=$('#xrd-traces');grid.replaceChildren();labels.replaceChildren();traces.replaceChildren();
    for(let i=0;i<=4;i++){
      const value=maxY*i/4,y=yScale(value);grid.append(node('line',{x1:64,x2:736,y1:y,y2:y,stroke:'#25324b','stroke-dasharray':'3 5'}));labels.append(node('text',{x:55,y:y+4,'text-anchor':'end'},Math.round(value).toLocaleString('en-US')));
    }
    const ticks=range==='detail'?[13,14,15,16,17,18]:[5,15,25,35,45,55,65,75];
    ticks.forEach(v=>{const x=xScale(v);labels.append(node('text',{x:Math.min(x,736),y:427,'text-anchor':'middle'},v+'°'));});
    labels.append(node('text',{x:64,y:18},en()?'Intensity / counts':'强度 / counts'),node('text',{x:736,y:18,'text-anchor':'end'},'2θ / °'));
    const path=(fn)=>visibleRows.map((r,i)=>`${i?'L':'M'}${xScale(r[0]).toFixed(2)},${fn(r).toFixed(2)}`).join('');
    const addPath=(d,color,width=1.1,opacity=1,dash='')=>{traces.append(node('path',{d,fill:'none',stroke:color,'stroke-width':width,opacity,'stroke-dasharray':dash,'vector-effect':'non-scaling-stroke'}));};
    if(range==='full')traces.append(node('rect',{x:xScale(13),y:30,width:xScale(18.2)-xScale(13),height:228,fill:'#76a9ff',opacity:.065}));
    if(step>=1)data.phases.forEach((p,i)=>{
      const active=selected<0||selected===i;
      addPath(path(r=>yScale(r[i+4])),p.color,active?1.25:.6,active?.85:.09);
      const ticks=p.peaks.filter(v=>v>=minAngle&&v<=maxAngle).map(v=>`M${xScale(v).toFixed(2)},${384+i*6}v4`).join('');addPath(ticks,p.color,.75,active?.9:.12);
    });
    addPath(path(r=>yScale(r[1])),'#dce6fa',1,step>=1?.55:1);
    if(step>=2)addPath(path(r=>yScale(r[2])),'#77f6d2',1.25,.9);
    if(background)addPath(path(r=>yScale(r[3])),'#ffca88',1,.75,'4 4');
    grid.append(node('line',{x1:64,x2:736,y1:323,y2:323,stroke:'#566785','stroke-dasharray':'3 4'}));
    labels.append(node('text',{x:64,y:285},en()?'Residual ΔI = observed − calculated':'残差 ΔI = 实测 − 拟合'));
    if(step>=2){addPath(path(r=>323-(r[1]-r[2])/residualMax*39),'#9aaed1',.85);labels.append(node('text',{x:55,y:307,'text-anchor':'end'},'±'+Math.ceil(residualMax)),node('text',{x:55,y:327,'text-anchor':'end'},'0'));}
    else labels.append(node('text',{x:400,y:328,'text-anchor':'middle'},en()?'Residual appears at the fit-check step':'进入「检验拟合」查看残差'));
    phaseButtons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(selected<0||selected===i));b.querySelector('small').textContent=data.phases[i][en()?'en':'zh'];b.setAttribute('aria-label',`${data.phases[i][en()?'en':'zh']}, ${data.phases[i].fraction}%`);});
    $('#xrd-all').setAttribute('aria-pressed',String(selected<0));
    root.querySelectorAll('[data-xrd-range]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.xrdRange===range)));
    $('#xrd-background').setAttribute('aria-pressed',String(background));
    $('#egypt-chart-title').textContent=en()?'Measured diffraction, fitted components, background and residual of Egyptian cosmetic powder':'古埃及化妆粉实测曲线、物相分量、背景与残差';
    const first=Math.round((minAngle-data.rows[0][0])*100),last=Math.min(6999,Math.round((maxAngle-data.rows[0][0])*100));$('#xrd-angle').min=first;$('#xrd-angle').max=last;
    readout(Math.max(first,Math.min(last,inspected)));
  }
  root.querySelectorAll('[data-xrd-range]').forEach(b=>b.addEventListener('click',()=>{range=b.dataset.xrdRange;draw();}));
  $('#xrd-background').addEventListener('click',()=>{background=!background;draw();});
  $('#xrd-all').addEventListener('click',()=>{selected=-1;draw();});
  $('#xrd-angle').addEventListener('input',e=>readout(Number(e.target.value)));
  $('#xrd-hit').addEventListener('pointermove',e=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());const angle=minAngle+Math.max(0,Math.min(1,(p.x-64)/672))*(maxAngle-minAngle);readout(Math.round((angle-data.rows[0][0])*100));});
  new MutationObserver(draw).observe($('.phase-story-board'),{attributes:true,attributeFilter:['data-step']});
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  draw();
}
window.addEventListener('egyptdataready',initEgyptChart,{once:true});
initEgyptChart();

(() => {
  const root = document.querySelector('#benchmarks');
  const data = window.benchmarkData;
  if (!root || !data) return;

  const $ = selector => root.querySelector(selector);
  const metricSelect = $('#benchmark-metric');
  const conditionSelect = $('#benchmark-condition');
  const datasets = root.querySelectorAll('[data-bench-dataset]');
  let dataset = 0;

  const copy = {
    zh: {
      eyebrow: 'DeltaXRDbench', title: '物相识别评测',
      intro: '从模拟图谱到真实实验，在相同任务与输入条件下，查看干将与各基线的识别表现。',
      datasetLabel: '数据集', metricLabel: '任务 / 指标', inputLabel: '输入条件',
      conditions: ['仅 XRD', 'XRD + 组成信息'], higher: '越高越好', coverage: '非空预测占比',
      ahead: '领先最强基线', tied: '与最强基线持平', gap: '与最强基线的分差', pp: '个百分点',
      single: '单相', multi: '多相',
      metrics: {
        single: ['Top-1', 'Top-1 准确率', '首位候选结构与参考结构匹配的样本占比。'],
        singleTop3: ['Top-3', 'Top-3 准确率', '前三个候选中至少有一个结构与参考结构匹配的样本占比。'],
        singleTop5: ['Top-5', 'Top-5 准确率', '前五个候选中至少有一个结构与参考结构匹配的样本占比。'],
        singleMRR5: ['MRR@5', 'MRR@5', '取首个正确结构排名的倒数，再对所有样本求平均。前五名均未命中时计零。'],
        multiF1: ['F1', '样本宏平均 F1', '先按每个混合样本的精确率和召回率计算 F1，再对所有样本求平均。'],
        multiExact: ['完整相集', '完整相集恢复率', '预测相集与参考相集完全匹配的样本占比，要求既无遗漏也无多报。'],
        multiPrecision: ['精确率', '平均精确率', '对每个样本，计算预测物相中与参考物相匹配的比例，再对样本求平均。'],
        multiRecall: ['召回率', '平均召回率', '对每个样本，计算参考物相中被正确识别的比例，再对样本求平均。'],
        multiCoverage: ['覆盖率', '覆盖率', '至少返回一个有效预测物相的样本占比。覆盖率不衡量预测是否正确。']
      },
      simulated: '模拟图谱', experimental: '实验图谱',
      samples: '个样本', mixtures: '个混合样本 / 轮 · 3 个随机种子的均值',
      methodTitle: '数据来源与评测口径 · 补充表',
      methodSingle: '使用 ganjiang.db 进行结构匹配。缺失或无效的预测计零。干将的得分为多次运行的均值。',
      versions: ['仅输入 XRD 时使用干将初始版。三种生成模型均使用 Uni-3DAR 预测的元素。', '提供参考组成时使用干将 V0.2.0。'],
      subset: 'PXRDGen（PXRDGen-Flow）只评测每个结构不超过 100 个原子的样本。XtalNet 指 XtalNet-HMOF100。',
      methodMulti: '用同一数据集的两条或三条单相图谱合成混合样本，按 ganjiang.db 中的结构一一匹配。空预测计零。每轮先对样本求平均，再对三个随机种子的结果等权平均。',
      composition: '干将和 AutoXRD 在推断时获得混合物的元素列表。AutoAnalyzer 和 S-CNN 使用各相的参考最简化学式筛选已有预测。'
    },
    en: {
      eyebrow: 'DeltaXRDbench', title: 'Phase identification benchmarks',
      intro: 'Compare GanJiang with the baselines on simulated and experimental patterns under the same task and input condition.',
      datasetLabel: 'Dataset', metricLabel: 'Task / metric', inputLabel: 'Input condition',
      conditions: ['XRD only', 'XRD + composition'], higher: 'Higher is better', coverage: 'Non-empty predictions',
      ahead: 'Ahead of the best baseline', tied: 'Tied with the best baseline', gap: 'Difference vs. the best baseline', pp: 'percentage points',
      single: 'Single phase', multi: 'Multiphase',
      metrics: {
        single: ['Top-1', 'Top-1 accuracy', 'The percentage of samples whose first candidate matches the reference structure.'],
        singleTop3: ['Top-3', 'Top-3 accuracy', 'The percentage of samples with a matching structure among the first three candidates.'],
        singleTop5: ['Top-5', 'Top-5 accuracy', 'The percentage of samples with a matching structure among the first five candidates.'],
        singleMRR5: ['MRR@5', 'MRR@5', 'The mean reciprocal rank of the first correct structure, with zero for samples with no match in the top five.'],
        multiF1: ['F1', 'Sample-macro F1', 'F1 is calculated from precision and recall for each mixture before averaging across mixtures.'],
        multiExact: ['Exact set', 'Exact phase-set recovery', 'The percentage of mixtures for which all phases are identified with no missing or extra phases.'],
        multiPrecision: ['Precision', 'Mean precision', 'The fraction of predicted phases that match reference phases, averaged over mixtures.'],
        multiRecall: ['Recall', 'Mean recall', 'The fraction of reference phases correctly identified, averaged over mixtures.'],
        multiCoverage: ['Coverage', 'Coverage', 'The percentage of mixtures with at least one valid predicted phase, regardless of correctness.']
      },
      simulated: 'Simulated patterns', experimental: 'Experimental patterns',
      samples: 'samples', mixtures: 'mixtures per run · mean over 3 seeds',
      methodTitle: 'Sources and evaluation protocol · Supplementary Table',
      methodSingle: 'Structures are matched using ganjiang.db. Missing or invalid predictions score zero. GanJiang scores are averages across runs.',
      versions: ['The XRD-only results use the initial GanJiang version. All three generative models use elements predicted by Uni-3DAR.', 'With reference composition supplied, the results use GanJiang V0.2.0.'],
      subset: 'PXRDGen (PXRDGen-Flow) is limited to structures with at most 100 atoms. XtalNet denotes XtalNet-HMOF100.',
      methodMulti: 'Mixtures combine two or three single-phase patterns from the same dataset. Structures are matched one to one using ganjiang.db. Empty predictions score zero. Scores are averaged over mixtures, then equally over three seeds.',
      composition: 'GanJiang and AutoXRD receive the elements in the mixture during inference. AutoAnalyzer and S-CNN use the reference reduced formula of each phase to filter fixed predictions.'
    }
  };

  function draw() {
    const c = copy[document.documentElement.lang === 'en' ? 'en' : 'zh'];
    const metric = metricSelect.value;
    const single = metric.startsWith('single');
    const condition = Number(conditionSelect.value);
    const [, title, definition] = c.metrics[metric];
    const cohort = data.datasets[dataset];
    root.querySelectorAll('[data-bench-copy]').forEach(el => el.textContent = c[el.dataset.benchCopy]);
    $('.science-switch').setAttribute('aria-label', c.datasetLabel);
    datasets.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.benchDataset) === dataset)));
    for (const option of metricSelect.options) {
      const task = option.value.startsWith('single') ? c.single : c.multi;
      option.textContent = `${task} · ${c.metrics[option.value][0]}`;
    }
    for (const option of conditionSelect.options) option.textContent = c.conditions[option.value];

    // Each row lists diffraction-only scores, then composition-supplied scores, in dataset order.
    const entries = Object.entries(data[metric]).map(([name, scores]) => ({
      name: name === 'Gan Jiang' ? 'GanJiang' : name,
      value: scores[condition][dataset]
    })).sort((a, b) => b.value - a.value);
    const ours = entries.find(entry => entry.name === 'GanJiang');
    const baselines = entries.filter(entry => entry !== ours);
    const best = baselines[0].value;
    const bestNames = baselines.filter(entry => entry.value === best).map(entry => entry.name).join(' / ');
    const difference = ours.value - best;
    $('#benchmark-chart-title').textContent = `${cohort} / ${title}`;
    $('#benchmark-annotation').textContent = metric === 'multiCoverage' ? c.coverage : c.higher;
    const chart = $('#benchmark-bars');
    chart.replaceChildren();
    chart.setAttribute('aria-label', [cohort, title, c.conditions[condition], ...entries.map(e => `${e.name} ${e.value.toFixed(2)}%`)].join(', '));
    for (const entry of entries) {
      const row = document.createElement('div');
      row.className = 'benchmark-row' + (entry === ours ? ' is-ours' : '');
      row.innerHTML = `<span>${entry.name}</span><div class="benchmark-track"><i style="width:${entry.value}%"></i></div><b>${entry.value.toFixed(2)}<small>%</small></b>`;
      chart.append(row);
    }
    $('#benchmark-lead').textContent = difference > 0 ? c.ahead : difference === 0 ? c.tied : c.gap;
    $('#benchmark-gain').textContent = (difference > 0 ? '+' : '') + difference.toFixed(2);
    $('#benchmark-score').textContent = ours.value.toFixed(2) + '%';
    $('#benchmark-comparison').textContent = `${title} · ${c.conditions[condition]}\nvs. ${bestNames} (${best.toFixed(2)}%)`;

    const count = single ? data.singleCounts[dataset] : data.mixturesPerRun;
    const context = [dataset === 0 ? c.simulated : c.experimental, `N = ${count.toLocaleString('en-US')} ${single ? c.samples : c.mixtures}`];
    if (single && data.pxrdGenCounts[dataset] !== count) context.push(`PXRDGen N = ${data.pxrdGenCounts[dataset]}`);
    $('#benchmark-context').textContent = context.join(' · ');
    $('#benchmark-method-title').textContent = `${c.methodTitle} ${single ? 'S5' : 'S6'}`;
    const method = single ? [c.methodSingle, c.versions[condition], c.subset] : [c.methodMulti, condition && c.composition];
    $('#benchmark-method-text').textContent = [definition, ...method].filter(Boolean).join(' ');
  }

  document.querySelectorAll('[data-bench-proof]').forEach(link => {
    const index = Number(link.dataset.benchProof);
    link.querySelector('strong').firstChild.textContent = data.single['Gan Jiang'][0][index].toFixed(2);
    link.addEventListener('click', () => {
      dataset = index;
      metricSelect.value = 'single';
      conditionSelect.value = '0';
      draw();
    });
  });
  datasets.forEach(button => button.addEventListener('click', () => {
    dataset = Number(button.dataset.benchDataset);
    draw();
  }));
  metricSelect.addEventListener('change', draw);
  conditionSelect.addEventListener('change', draw);
  new MutationObserver(draw).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  draw();
})();
