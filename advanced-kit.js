/* Bounded input and presentation for advanced graph/recursive lessons. Algorithms live in each lesson. */
(() => {
  'use strict';
  const K = window.DSALesson, G = window.StructureView;
  function edges(n, requests, weighted = true, minimum = -20, maximum = 20) {
    if (!Number.isInteger(n) || n < 0 || n > 8) throw new Error('Use 0..8 vertices numbered 0..n-1.');
    if (!Array.isArray(requests) || requests.length > 16 || requests.some(e => !Array.isArray(e) || e.length !== (weighted ? 3 : 2) || e.slice(0, 2).some(v => !Number.isInteger(v) || v < 0 || v >= n) || weighted && (!Number.isInteger(e[2]) || e[2] < minimum || e[2] > maximum))) throw new Error(`Use up to 16 JSON ${weighted ? `triples [u,v,weight], integer weights ${minimum}..${maximum}` : 'pairs [u,v]'}, with endpoints in 0..n-1.`);
  }
  function graph(n, requests, directed = true, minimum = -20, maximum = 20) {
    edges(n, requests, true, minimum, maximum);
    const rows = Array.from({length:n}, () => new Map());
    for (const [u,v,w] of requests) {rows[u].set(v, Math.min(rows[u].get(v) ?? Infinity, w)); if (!directed) rows[v].set(u, Math.min(rows[v].get(u) ?? Infinity, w));}
    return {n, directed, weighted:true, adj:rows.map(row => [...row]), edges:rows.flatMap((row,u) => [...row].filter(([v]) => directed || u <= v).map(([v,w]) => [u,v,w]))};
  }
  function trace(codes, mode, graph, title) {
    if (!Object.hasOwn(codes, mode)) throw new Error('Choose an available algorithm mode.');
    const steps = [];
    return {steps, emit(line, caption, state = {}, options = {}) {
      const {metadata = [], states = [], viewTitle, ...rest} = state;
      let view;
      if (graph) {
        view = G.graphView(graph.n, graph.edges, graph.directed, metadata, states, viewTitle ?? title);
        const pairs = new Set(graph.edges.map(([u,v]) => `${u},${v}`));
        view.edges.forEach((e,i) => {const [u,v,w] = graph.edges[i]; if (graph.weighted) e.label = String(w); if (graph.directed && u !== v && pairs.has(`${v},${u}`)) e.bend = 26;});
        // Separate crossing weight labels in the small circular teaching layout.
        if (graph.weighted) {
          const nodes = new Map(view.nodes.map(n => [n.id,n]));
          const turn = (a,b,c) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
          view.edges.forEach((e,i) => {
            if (e.bend || e.from === e.to) return;
            const a=nodes.get(e.from), b=nodes.get(e.to);
            for (const other of view.edges.slice(0,i)) {
              if ([other.from,other.to].some(id => id===e.from || id===e.to)) continue;
              const c=nodes.get(other.from), d=nodes.get(other.to);
              if (turn(a,b,c)*turn(a,b,d)<0 && turn(c,d,a)*turn(c,d,b)<0) {e.bend=36;break;}
            }
          });
        }
      }
      K.capture(steps, codes[mode], line, {array:[], lanes:[], caption, ...(view ? {view} : {}), ...(graph?.weighted ? {table:{caption:'Normalized weighted input · repeated pairs keep the minimum',headers:['From','To','Weight'],rows:graph.edges}} : {}), ...rest, ...options});
    }};
  }
  const lane = (label, values, checking = [], changing = [], done = []) => ({label, values:values.map(v => v === Infinity ? 'None' : v === 'unbounded' ? '−∞' : K.py(v)), checking, changing, done, emptyMessage:'Empty'});
  function lex(a,b) {for (let i=0;i<Math.min(a.length,b.length);i++) if(a[i]!==b[i]) return a[i]-b[i];return a.length-b.length;}
  function push(heap, item) {heap.push(item);let i=heap.length-1;while(i){const p=(i-1)>>1;if(lex(heap[p],item)<=0)break;heap[i]=heap[p];i=p;}heap[i]=item;}
  function pop(heap) {const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(2*i+1<heap.length){let c=2*i+1;if(c+1<heap.length&&lex(heap[c+1],heap[c])<0)c++;if(lex(last,heap[c])<=0)break;heap[i]=heap[c];i=c;}heap[i]=last;}return first;}
  function vertex(value,n,optional=false) {if(value===null&&(optional||n===0))return;if(!Number.isInteger(value)||value<0||value>=n)throw new Error('Choose an existing vertex; -1 means no target or an empty graph.');}
  function path(parent, source, target, distance) {if(target===null||distance[target]===Infinity)return null;const route=[];for(let u=target;u!==null;u=parent[u]){route.push(u);if(route.length>parent.length)throw new Error('A finite parent route must be acyclic.');}route.reverse();if(route[0]!==source)throw new Error('Parent route must begin at the source.');return route;}
  function mount(spec) {
    const {id,codes,modes,samples,solutions,practice,quiz,build} = spec;
    K.mount({id,codes,modes,samples,solutions,practice,quiz,build,onRender:G.render});
  }
  window.AdvancedLab = {edges,graph,trace,lane,lex,push,pop,vertex,path,mount};
})();
