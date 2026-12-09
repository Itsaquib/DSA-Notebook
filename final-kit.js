/* Shared mechanics for the final curriculum: heaps, linked chains and safe input. */
(() => {
  'use strict';
  const K=window.DSALesson,P=window.PatternLab;
  const compare=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]<b[i]?-1:1;}return 0;};
  class Heap {
    constructor(){this.data=[];}
    push(value){const a=this.data;a.push(value);let i=a.length-1;while(i){const p=(i-1)>>1;if(compare(a[p],a[i])<=0)break;[a[p],a[i]]=[a[i],a[p]];i=p;}}
    pop(){const a=this.data,first=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;while(2*i+1<a.length){let j=2*i+1;if(j+1<a.length&&compare(a[j+1],a[j])<0)j++;if(compare(a[i],a[j])<=0)break;[a[i],a[j]]=[a[j],a[i]];i=j;}}return first;}
    get size(){return this.data.length;}
    get top(){return this.data[0];}
  }
  class Chain {
    constructor(){this.root={key:null};this.root.prev=this.root.next=this.root;this.nodes=new Map();}
    erase(key){const node=this.nodes.get(key);if(!node)return;node.prev.next=node.next;node.next.prev=node.prev;this.nodes.delete(key);return node;}
    append(key,value){const node=this.erase(key)||{key};node.value=value;node.prev=this.root.prev;node.next=this.root;this.root.prev.next=node;this.root.prev=node;this.nodes.set(key,node);}
    oldest(){return this.root.next.key;}
    keys(){const out=[];for(let node=this.root.next;node!==this.root;node=node.next)out.push(node.key);return out;}
    get size(){return this.nodes.size;}
  }
  function sorted(a){K.validateNumbers(a,{limit:16,min:-99,max:99});if(a.some((x,i)=>i&&a[i-1]>x))throw new Error('Use values sorted from smallest to largest.');}
  function ranges(q,n,nonempty=false){if(!Array.isArray(q)||q.length>10||q.some(x=>!Array.isArray(x)||x.length!==2||x.some(v=>!Number.isInteger(v))||x[0]<0||x[1]>n||(nonempty?x[0]>=x[1]:x[0]>x[1])))throw new Error(`Use up to 10 valid ${nonempty?'nonempty ':''}[left,right) ranges within 0..${n}.`);}
  function intervals(a,limit=12){if(!Array.isArray(a)||a.length>limit||a.some(x=>!Array.isArray(x)||x.length!==2||x.some(v=>!Number.isInteger(v)||v< -30||v>30)||x[0]>x[1]))throw new Error('Use up to 12 integer [start,end] pairs, -30..30, with start <= end.');}
  function cacheCommands(a){if(!Array.isArray(a)||a.length>20||a.some(c=>!Array.isArray(c)||!['get','put'].includes(c[0])||c.length!==(c[0]==='get'?2:3)||c.slice(1).some(x=>!Number.isInteger(x)||x< -99||x>99)))throw new Error('Use up to 20 commands ["get",key] or ["put",key,value], with integers -99..99.');}
  function field(name,action){try{return action();}catch(error){error.field=name;throw error;}}
  function linkView(next,values,states={},head=0,title='Actual next links · IDs stay in allocation order'){
    return{title,width:Math.max(340,values.length*110+80),height:190,nodes:values.map((v,i)=>({id:'n'+i,text:String(v),meta:(i===head?'head · ':'')+'next '+(next[i]===-1?'None':next[i]),x:65+110*i,y:90,state:states[i]||''})),edges:next.flatMap((j,i)=>j===-1?[]:[{from:'n'+i,to:'n'+j,directed:true,bend:j<i||j>i+1?120:0}])};
  }
  function render(player,step){
    P.render(player,step);
    if(!step)return;
    const lanes=player.stage.querySelectorAll('.animation-lane');
    for(const index of step.proseLanes||[]){
      const lane=lanes[index];if(!lane)continue;lane.classList.add('final-prose-lane');
      const row=lane.querySelector('.array-stage');row.tabIndex=0;row.setAttribute('role','region');row.setAttribute('aria-label',lane.querySelector('.lane-heading').textContent+'; scroll to explore');row.scrollTop=row.scrollHeight;
    }
  }
  window.FinalLab={Heap,Chain,sorted,ranges,intervals,cacheCommands,field,linkView,render};
})();
