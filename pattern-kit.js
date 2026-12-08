/* Local table presentation and validation. Each lesson owns its algorithm and Python. */
(() => {
  'use strict';
  const K=window.DSALesson;
  function json(text){try{return JSON.parse(text);}catch{throw new Error('Enter a JSON array like the examples, or [] for empty.');}}
  function text(value,limit=24){if(typeof value!=='string')throw new Error('Enter text.');const chars=Array.from(value);if(chars.some(c=>c.codePointAt(0)>=0xd800&&c.codePointAt(0)<=0xdfff))throw new Error('Use valid Unicode characters.');if(chars.length>limit)throw new Error(`Use at most ${limit} Unicode code points.`);return chars;}
  function whole(value,min,max){if(!Number.isInteger(value)||value<min||value>max)throw new Error(`Use a whole number from ${min} to ${max}.`);}
  function lane(label,values,checking=[],changing=[],done=[],labels){return{label,values:values.map(v=>v===Infinity?'∞':K.py(v)),checking,changing,done,labels,emptyMessage:'Empty'};}
  function recorder(codes,mode){if(!Object.hasOwn(codes,mode))throw new Error('Choose an available algorithm mode.');const steps=[];return{steps,emit(line,caption,state={}){const frame=state.finished?{...state,lanes:(state.lanes??[]).map(lane=>({...lane,checking:[],changing:[],done:lane.values.map((_,i)=>i)}))}:state;K.capture(steps,codes[mode],line,{array:[],lanes:[],caption,...frame});}};}
  function matrix(title,rows,rowLabels,columnLabels,checking=[],changing=[],done=[]){return{title,rows,rowLabels,columnLabels,checking,changing,done};}
  function render(player,step){
    window.StructureView.render(player,step);
    if(!step?.matrix){player.patternScroll=null;return;}
    const m=step.matrix,panel=document.createElement('section');panel.className='structure-panel pattern-panel';
    const heading=document.createElement('h3');heading.className='lane-heading';heading.textContent=m.title;panel.append(heading);
    const viewport=document.createElement('div');viewport.className='table-scroll pattern-table-scroll';viewport.tabIndex=0;viewport.setAttribute('role','region');viewport.setAttribute('aria-label',m.title+'; scroll to explore');
    const table=document.createElement('table');table.className='pattern-table';const caption=document.createElement('caption');caption.className='sr-only';caption.textContent=m.title;table.append(caption);
    const head=document.createElement('thead'),hr=document.createElement('tr'),corner=document.createElement('th');corner.scope='col';corner.textContent='State';hr.append(corner);
    for(const label of m.columnLabels??m.rows[0]?.map((_,i)=>i)??[]){const th=document.createElement('th');th.scope='col';th.textContent=String(label);hr.append(th);}head.append(hr);table.append(head);
    const body=document.createElement('tbody'),sets=Object.fromEntries(['checking','changing','done'].map(key=>[key,new Set((m[key]??[]).map(p=>p.join(',')))]));
    m.rows.forEach((row,r)=>{const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=String(m.rowLabels?.[r]??r);tr.append(th);row.forEach((value,c)=>{const td=document.createElement('td');td.textContent=value===Infinity?'∞':K.py(value);td.dataset.cell=r+','+c;for(const key of ['done','checking','changing'])if(sets[key].has(r+','+c))td.className=key;tr.append(td);});body.append(tr);});table.append(body);viewport.append(table);panel.append(viewport);player.stage.prepend(panel);
    if(player.patternScroll){viewport.scrollLeft=player.patternScroll.left;viewport.scrollTop=player.patternScroll.top;}
    const active=table.querySelector('.changing')||table.querySelector('.checking');if(active){const a=active.getBoundingClientRect(),b=viewport.getBoundingClientRect();if(a.top<b.top+35||a.bottom>b.bottom-5)viewport.scrollTop+=a.top-b.top-viewport.clientHeight/2+a.height/2;if(a.left<b.left+5||a.right>b.right-5)viewport.scrollLeft+=a.left-b.left-viewport.clientWidth/2+a.width/2;}
    viewport.addEventListener('scroll',()=>{player.patternScroll={left:viewport.scrollLeft,top:viewport.scrollTop};});
  }
  window.PatternLab={json,text,whole,lane,recorder,matrix,render};
})();
