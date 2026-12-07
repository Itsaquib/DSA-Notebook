/* Offline SVG/table presentation for prefix, range, and graph lessons. */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  function svg(tag,attributes){const node=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attributes))node.setAttribute(k,String(v));return node;}
  function render(player,step){
    if(!step?.view){player.structureScroll=null;return;}
    const old=player.stage.querySelector('.structure-panel');if(old)old.remove();
    const panel=document.createElement('section');panel.className='structure-panel';
    const heading=document.createElement('h3');heading.className='lane-heading';heading.textContent=step.view.title;panel.append(heading);
    const viewport=document.createElement('div');viewport.className='structure-viewport';viewport.tabIndex=0;viewport.setAttribute('role','region');viewport.setAttribute('aria-label',step.view.title+'; scroll to explore');
    const board=document.createElement('div');board.className='structure-board';board.style.width=step.view.width+'px';board.style.height=step.view.height+'px';
    const drawing=svg('svg',{width:step.view.width,height:step.view.height,'aria-hidden':'true'}),map=new Map(step.view.nodes.map(n=>[n.id,n]));
    const markerId=player.root.id+'-arrow';const defs=svg('defs',{}),marker=svg('marker',{id:markerId,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'});marker.append(svg('path',{d:'M 0 0 L 10 5 L 0 10 z',fill:'currentColor'}));defs.append(marker);drawing.append(defs);
    for(const edge of step.view.edges){const a=map.get(edge.from),b=map.get(edge.to);if(!a||!b)continue;let line;
      if(a===b)line=svg('path',{d:`M ${a.x-20} ${a.y-25} C ${a.x-70} ${a.y-65},${a.x+70} ${a.y-65},${a.x+20} ${a.y-25}`});
      else{const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,offset=edge.directed?38:30,startX=a.x+dx/len*30,startY=a.y+dy/len*30,endX=b.x-dx/len*offset,endY=b.y-dy/len*offset;line=edge.bend?svg('path',{d:`M ${startX} ${startY} Q ${(a.x+b.x)/2-dy/len*edge.bend} ${(a.y+b.y)/2+dx/len*edge.bend} ${endX} ${endY}`}):svg('line',{x1:startX,y1:startY,x2:endX,y2:endY});}
      if(edge.directed)line.setAttribute('marker-end',`url(#${markerId})`);if(edge.dashed)line.setAttribute('stroke-dasharray','5 4');drawing.append(line);
      if(edge.label){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,bend=(edge.bend||0)/2;const text=svg('text',{x:a===b?a.x+40:(a.x+b.x)/2+6-dy/len*bend,y:a===b?a.y-42:(a.y+b.y)/2-5+dx/len*bend});text.textContent=edge.label;drawing.append(text);}
    }board.append(drawing);
    for(const n of step.view.nodes){const cell=document.createElement('div');cell.className='structure-node '+(n.state||'');cell.dataset.nodeId=n.id;cell.style.left=(n.x-38)+'px';cell.style.top=(n.y-30)+'px';cell.setAttribute('aria-label',n.id+': '+n.text+'; '+n.meta);const id=document.createElement('small'),value=document.createElement('b'),meta=document.createElement('small');id.textContent=n.id;value.textContent=n.text;meta.textContent=n.meta;cell.append(id,value,meta);board.append(cell);}
    if(!step.view.nodes.length){const empty=document.createElement('p');empty.className='structure-empty';empty.textContent='Empty structure · no data nodes';board.append(empty);}
    viewport.append(board);panel.append(viewport);
    if(step.table){const holder=document.createElement('div');holder.className='table-scroll';const table=document.createElement('table'),caption=document.createElement('caption'),thead=document.createElement('thead'),tr=document.createElement('tr'),body=document.createElement('tbody');caption.textContent=step.table.caption;table.append(caption);for(const text of step.table.headers){const th=document.createElement('th');th.scope='col';th.textContent=text;tr.append(th);}thead.append(tr);table.append(thead);for(const row of step.table.rows){const r=document.createElement('tr');row.forEach((text,i)=>{const cell=document.createElement(i?'td':'th');if(!i)cell.scope='row';cell.textContent=String(text);r.append(cell);});body.append(r);}table.append(body);holder.append(table);panel.append(holder);}
    player.stage.prepend(panel);
    const previous=player.structureScroll;
    if(previous){viewport.scrollLeft=previous.left;viewport.scrollTop=previous.top;}
    const active=board.querySelector('.changing,.checking');if(active){const a=active.getBoundingClientRect(),v=viewport.getBoundingClientRect();if(a.left<v.left+4||a.right>v.right-4)viewport.scrollLeft+=a.left-v.left-viewport.clientWidth/2+a.width/2;if(a.top<v.top+4||a.bottom>v.bottom-4)viewport.scrollTop+=a.top-v.top-viewport.clientHeight/2+a.height/2;}
    viewport.addEventListener('scroll',()=>{player.structureScroll={left:viewport.scrollLeft,top:viewport.scrollTop};});
  }
  function validateGraph(n,edges){
    if(!Number.isInteger(n)||n<0||n>8)throw new Error('Use 0..8 vertices, numbered 0..n-1.');
    if(!Array.isArray(edges)||edges.length>16||edges.some(e=>!Array.isArray(e)||e.length!==2||e.some(v=>!Number.isInteger(v)||v<0||v>=n)))throw new Error('Use up to 16 edge pairs [u,v] with endpoints in 0..n-1; [] means no edges.');
  }
  function parseEdges(text){let edges;try{edges=JSON.parse(String(text));}catch{throw new Error('Enter JSON pairs such as [[0,1],[1,2]], or [].');}return edges;}
  function graphView(n,edges,directed,metadata,states,title){
    const nodes=Array.from({length:n},(_,i)=>{const angle=2*Math.PI*i/Math.max(n,1)-Math.PI/2;return{id:'v'+i,text:String(i),meta:metadata[i]||'',x:n===1?240:240+166*Math.cos(angle),y:n===1?205:205+148*Math.sin(angle),state:states[i]||''};});
    return{title,nodes,edges:edges.map(([u,v])=>({from:'v'+u,to:'v'+v,directed})),width:480,height:410};
  }
  window.StructureView={render,validateGraph,parseEdges,graphView};
})();
