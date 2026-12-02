/* Ordered-set and priority-heap models. Each repair frame shows an actual local subtree. */
(() => {
  'use strict';const K=window.DSALesson;
  const treeArity={insert:1,delete:1,contains:1,range:2,inorder:0,size:0,clear:0};
  const heapArity={push:1,pop:0,peek:0,replace:1,pushpop:1,size:0,clear:0};
  function parseCommands(text,heap=false){
    const raw=String(text).trim();if(raw==='[]')return[];if(!raw)throw new Error('Enter commands, or [] for no commands.');
    const parts=raw.split(/[;\n]/).map(s=>s.trim()).filter(Boolean);if(!parts.length)throw new Error('Use [] for no commands.');
    const commands=parts.map(part=>{const[op,...args]=part.toLowerCase().split(/\s+/);return[op,...args.map(s=>{if(!/^-?\d+$/.test(s))throw new Error('Command keys must be integers.');return Number(s);})];});validateCommands(commands,heap);return commands;
  }
  function validateCommands(commands,heap=false){
    const arity=heap?heapArity:treeArity;
    if(!Array.isArray(commands)||commands.length>20)throw new Error('Use at most 20 commands.');
    for(const c of commands){if(!Array.isArray(c)||!Object.hasOwn(arity,c[0])||c.length!==arity[c[0]]+1||c.slice(1).some(v=>!Number.isInteger(v)||v< -99||v>99))throw new Error('Use the listed commands with integer keys -99..99 and the correct argument count.');if(c[0]==='range'&&c[1]>c[2])throw new Error('A range needs low <= high.');}
  }
  function validateRun(values,commands,heap=false){
    K.validateNumbers(values,{limit:12});validateCommands(commands,heap);let size=values.length;const keys=new Set(values);
    const rejectCapacity=message=>{const error=new Error(message);error.field="commands";throw error;};
    for(const[op,value]of commands){if(heap){if(op==='push')size++;if(op==='pop'&&size)size--;if(op==='clear')size=0;if(size>16)rejectCapacity('This heap lab displays at most 16 live values.');}else{if(op==='insert')keys.add(value);if(op==='delete')keys.delete(value);if(op==='clear')keys.clear();if(keys.size>15)rejectCapacity('This tree lab displays at most 15 live keys.');}}
  }
  class Binary {
    constructor(family,event){this.family=family;this.root=null;this.event=event;this.serial=0;this.probes=0;this.rotations=0;this.flips=0;}
    node(key){return{id:'n'+this.serial++,key,left:null,right:null,height:1,red:true};}
    red(n){return Boolean(n&&n.red);}height(n){return n?n.height:0;}
    emit(text,caption,node,changing=false){this.event(text,caption,node,changing);}
    contains(key){let n=this.root;while(n){this.probes++;this.emit('self.probes += 1',`Inspect key ${n.key}; membership guards and explicit searches share this counter.`,n);if(key===n.key)return true;n=key<n.key?n.left:n.right;}return false;}
    values(){const out=[];function walk(n){if(n){walk(n.left);out.push(n.key);walk(n.right);}}walk(this.root);return out;}
    range(low,high){const out=[];function walk(n){if(!n)return;if(low<n.key)walk(n.left);if(low<=n.key&&n.key<=high)out.push(n.key);if(n.key<high)walk(n.right);}walk(this.root);return out;}
    pull(n){n.height=1+Math.max(this.height(n.left),this.height(n.right));}
    left(n){const top=n.right;n.right=top.left;top.left=n;if(this.family==='red-black'){top.red=n.red;n.red=true;}else{this.pull(n);this.pull(top);}this.rotations++;this.emit('return top  # Completed left rotation.','Rotate this actual subtree left. The caller will reconnect its returned root.',top,true);return top;}
    right(n){const top=n.left;n.left=top.right;top.right=n;if(this.family==='red-black'){top.red=n.red;n.red=true;}else{this.pull(n);this.pull(top);}this.rotations++;this.emit('return top  # Completed right rotation.','Rotate this actual subtree right; inorder key order is preserved.',top,true);return top;}
    flip(n){n.red=!n.red;n.left.red=!n.left.red;n.right.red=!n.right.red;this.flips++;this.emit('self.flips += 1  # Toggle a parent and both real children.','Toggle a parent and both children. Color metadata is distinct from animation highlight colors.',n,true);}
    fix(n){if(this.red(n.right))n=this.left(n);if(this.red(n.left)&&this.red(n.left.left))n=this.right(n);if(this.red(n.left)&&this.red(n.right))this.flip(n);return n;}
    balance(n){this.pull(n);if(this.height(n.left)-this.height(n.right)>1){if(this.height(n.left.left)<this.height(n.left.right))n.left=this.left(n.left);return this.right(n);}if(this.height(n.right)-this.height(n.left)>1){if(this.height(n.right.right)<this.height(n.right.left))n.right=this.right(n.right);return this.left(n);}this.emit('return node  # Heights and AVL balance restored.','Update the stored height and confirm this subtree needs no further rotation.',n,true);return n;}
    insert(n,key){if(!n){n=this.node(key);this.emit(this.family==='red-black'?'return Node(key)  # New incoming links are red.':'return Node(key)  # Allocate one new leaf.','Allocate a leaf for the absent key; duplicates have already been rejected by the guard.',n,true);return n;}if(key<n.key)n.left=this.insert(n.left,key);else n.right=this.insert(n.right,key);if(this.family==='avl')return this.balance(n);if(this.family==='red-black')return this.fix(n);this.emit('return node  # Return the updated subtree.','Reconnect the returned child subtree. An ordinary BST does not rebalance.',n,true);return n;}
    add(key){if(this.contains(key))return false;this.root=this.insert(this.root,key);if(this.family==='red-black')this.root.red=false;return true;}
    moveLeft(n){this.flip(n);if(this.red(n.right.left)){n.right=this.right(n.right);n=this.left(n);this.flip(n);}this.emit('return node  # Left descent now has a red resource.','Prepare the left descent so deleting a key will not remove a black level without repair.',n,true);return n;}
    moveRight(n){this.flip(n);if(this.red(n.left.left)){n=this.right(n);this.flip(n);}this.emit('return node  # Right descent now has a red resource.','Prepare a right descent while preserving equal black-height accounting.',n,true);return n;}
    eraseMin(n){if(!n.left){this.emit('return None  # Remove the successor leaf.','Remove this successor leaf; the caller reconnects the returned empty link.',n,true);return null;}if(!this.red(n.left)&&!this.red(n.left.left))n=this.moveLeft(n);n.left=this.eraseMin(n.left);return this.fix(n);}
    erase(n,key){
      if(this.family==='red-black'){
        if(key<n.key){if(!this.red(n.left)&&!this.red(n.left.left))n=this.moveLeft(n);n.left=this.erase(n.left,key);}
        else{if(this.red(n.left))n=this.right(n);if(key===n.key&&!n.right){this.emit('return None  # Delete the terminal matching key.','Delete a terminal matching key and return an empty child link.',n,true);return null;}if(!this.red(n.right)&&!this.red(n.right.left))n=this.moveRight(n);if(key===n.key){let next=n.right;while(next.left)next=next.left;n.key=next.key;this.emit('node.key = successor.key  # Copy the successor key, not its node identity.','Copy the successor key into this node; its old duplicate is removed next.',n,true);n.right=this.eraseMin(n.right);}else n.right=this.erase(n.right,key);}
        return this.fix(n);
      }
      if(key<n.key)n.left=this.erase(n.left,key);else if(key>n.key)n.right=this.erase(n.right,key);else{
        if(!n.left){this.emit('return node.right  # Bypass zero/one-child node.','Bypass this node using its right child, possibly null.',n.right,true);return n.right;}
        if(!n.right){this.emit('return node.left','Bypass this node using its left child.',n.left,true);return n.left;}
        let next=n.right;while(next.left)next=next.left;n.key=next.key;this.emit('node.key = successor.key  # Copy the successor key, not its node identity.','Replace a two-child key with its inorder successor, retaining this node identity.',n,true);n.right=this.erase(n.right,next.key);
      }
      if(this.family==='avl')return this.balance(n);this.emit('return node  # Return the repaired deletion subtree.','Reconnect the deletion result; this subtree is still an ordinary ordered BST.',n,true);return n;
    }
    remove(key){if(!this.contains(key))return false;if(this.family==='red-black'&&!this.red(this.root.left)&&!this.red(this.root.right))this.root.red=true;this.root=this.erase(this.root,key);if(this.family==='red-black'&&this.root)this.root.red=false;return true;}
  }
  const lower=(a,x)=>{let lo=0,hi=a.length;while(lo<hi){const mid=Math.floor((lo+hi)/2);if(a[mid]<x)lo=mid+1;else hi=mid;}return lo;};
  const upper=(a,x)=>{let lo=0,hi=a.length;while(lo<hi){const mid=Math.floor((lo+hi)/2);if(a[mid]<=x)lo=mid+1;else hi=mid;}return lo;};
  class Multi {
    constructor(plus,t,event){this.plus=plus;this.t=t;this.event=event;this.root=null;this.serial=0;this.probes=this.splits=this.merges=this.borrows=0;}
    node(leaf=true){return{id:'p'+this.serial++,leaf,keys:[],children:[],next:null,minimum:null};}
    emit(text,caption,n,changing=false){this.event(text,caption,n,changing);}
    refresh(n){if(n.leaf)n.minimum=n.keys.length?n.keys[0]:null;else{n.keys=n.children.slice(1).map(c=>c.minimum);n.minimum=n.children[0].minimum;}}
    findLeaf(key){let n=this.root;while(n){this.probes++;this.emit('self.probes += 1','Inspect a page of routing keys; a page probe is not a hidden disk timing measurement.',n);if(n.leaf)return n;n=n.children[upper(n.keys,key)];}return null;}
    contains(key){if(this.plus){const n=this.findLeaf(key);return Boolean(n&&n.keys.includes(key));}let n=this.root;while(n){this.probes++;this.emit('self.probes += 1','Inspect this page; B-tree record keys may also live in internal pages.',n);const i=lower(n.keys,key);if(i<n.keys.length&&n.keys[i]===key)return true;n=n.leaf?null:n.children[i];}return false;}
    values(){const a=[];if(this.plus){let n=this.root;while(n&&!n.leaf)n=n.children[0];while(n){a.push(...n.keys);n=n.next;}return a;}function visit(n){if(!n)return;n.keys.forEach((k,i)=>{if(!n.leaf)visit(n.children[i]);a.push(k);});if(!n.leaf)visit(n.children.at(-1));}visit(this.root);return a;}
    range(low,high){if(!this.plus)return this.values().filter(k=>low<=k&&k<=high);let n=this.findLeaf(low);const a=[];while(n){for(const k of n.keys){if(k>high)return a;if(k>=low)a.push(k);}this.emit('node = node.next  # Follow the range leaf link.','Continue the inclusive range through the linked leaf chain.',n);n=n.next;}return a;}
    split(parent,index){const n=parent.children[index],r=this.node(n.leaf),middle=n.keys[this.t-1];r.keys=n.keys.slice(this.t);n.keys=n.keys.slice(0,this.t-1);if(!n.leaf){r.children=n.children.slice(this.t);n.children=n.children.slice(0,this.t);}parent.keys.splice(index,0,middle);parent.children.splice(index+1,0,r);this.splits++;this.emit('self.splits += 1  # Promote one record key, splitting a full child.','Split a full child and promote its median record into the parent page.',parent,true);}
    nonfull(n,key){let i=lower(n.keys,key);if(n.leaf){n.keys.splice(i,0,key);this.emit('node.keys.insert(index, key)  # Insert into a nonfull leaf.','Insert into the nonfull leaf in key order.',n,true);return;}if(n.children[i].keys.length===2*this.t-1){this.split(n,i);if(key>n.keys[i])i++;}this.nonfull(n.children[i],key);}
    plusInsert(n,key){if(n.leaf)n.keys.splice(lower(n.keys,key),0,key);else{const i=upper(n.keys,key),r=this.plusInsert(n.children[i],key);if(r)n.children.splice(i+1,0,r);}this.refresh(n);if(n.leaf?n.keys.length<=2*this.t-1:n.children.length<=2*this.t){this.emit('self.refresh(node)  # Refresh after B+ insertion.','Refresh the cached subtree minimum and copied routing separators.',n,true);return null;}const r=this.node(n.leaf);if(n.leaf){r.keys=n.keys.slice(this.t);n.keys=n.keys.slice(0,this.t);r.next=n.next;n.next=r;}else{r.children=n.children.slice(this.t);n.children=n.children.slice(0,this.t);}this.refresh(n);this.refresh(r);this.splits++;this.emit('self.splits += 1  # Copy routing separators; keep records in linked leaves.','The actual split siblings are shown before their caller reconnects them; records remain in leaves.',[n,r],true);return r;}
    add(key){if(this.contains(key))return false;if(!this.root)this.root=this.node();if(this.plus){const r=this.plusInsert(this.root,key);if(r){const p=this.node(false);p.children=[this.root,r];this.refresh(p);this.root=p;}}else{if(this.root.keys.length===2*this.t-1){const p=this.node(false);p.children=[this.root];this.split(p,0);this.root=p;}this.nonfull(this.root,key);}return true;}
    merge(parent,index){const left=parent.children[index],right=parent.children[index+1];left.keys.push(parent.keys.splice(index,1)[0],...right.keys);if(!left.leaf)left.children.push(...right.children);parent.children.splice(index+1,1);this.merges++;this.emit('self.merges += 1  # Merge siblings with their parent separator record.','Merge siblings with their intervening parent record. The parent loses a key and child.',parent,true);}
    fill(parent,index){const c=parent.children[index];
      if(index>0&&parent.children[index-1].keys.length>=this.t){const s=parent.children[index-1];c.keys.unshift(parent.keys[index-1]);parent.keys[index-1]=s.keys.pop();if(!c.leaf)c.children.unshift(s.children.pop());this.borrows++;this.emit('self.borrows += 1  # Borrow through the left parent separator.','Borrow a left sibling key through the parent separator.',parent,true);}
      else if(index<parent.keys.length&&parent.children[index+1].keys.length>=this.t){const s=parent.children[index+1];c.keys.push(parent.keys[index]);parent.keys[index]=s.keys.shift();if(!c.leaf)c.children.push(s.children.shift());this.borrows++;this.emit('self.borrows += 1  # Borrow through the right parent separator.','Borrow a right sibling key through the parent separator.',parent,true);}
      else if(index<parent.keys.length)this.merge(parent,index);else{this.merge(parent,index-1);index--;}return index;
    }
    erase(n,key){let i=lower(n.keys,key);if(i<n.keys.length&&n.keys[i]===key){if(n.leaf){n.keys.splice(i,1);this.emit('node.keys.pop(index)  # Remove a leaf record.','Remove a record from this leaf page.',n,true);}else if(n.children[i].keys.length>=this.t){let before=n.children[i];while(!before.leaf)before=before.children.at(-1);n.keys[i]=before.keys.at(-1);this.erase(n.children[i],n.keys[i]);}else if(n.children[i+1].keys.length>=this.t){let after=n.children[i+1];while(!after.leaf)after=after.children[0];n.keys[i]=after.keys[0];this.erase(n.children[i+1],n.keys[i]);}else{this.merge(n,i);this.erase(n.children[i],key);}}else if(!n.leaf){if(n.children[i].keys.length===this.t-1)i=this.fill(n,i);this.erase(n.children[i],key);}}
    count(n){return n.leaf?n.keys.length:n.children.length;}
    repair(parent,index){const c=parent.children[index];
      if(index>0&&this.count(parent.children[index-1])>this.t){const left=parent.children[index-1];if(c.leaf)c.keys.unshift(left.keys.pop());else c.children.unshift(left.children.pop());this.refresh(left);this.refresh(c);this.borrows++;this.emit('self.borrows += 1  # B+ borrow left, then refresh routing minima.','Borrow from the left page; refresh minima before parent routing separators.',parent,true);}
      else if(index+1<parent.children.length&&this.count(parent.children[index+1])>this.t){const right=parent.children[index+1];if(c.leaf)c.keys.push(right.keys.shift());else c.children.push(right.children.shift());this.refresh(right);this.refresh(c);this.borrows++;this.emit('self.borrows += 1  # B+ borrow right, then refresh routing minima.','Borrow from the right page without moving a routing separator into leaf records.',parent,true);}
      else{const start=index>0?index-1:index,left=parent.children[start],right=parent.children[start+1];if(c.leaf){left.keys.push(...right.keys);left.next=right.next;}else left.children.push(...right.children);parent.children.splice(start+1,1);this.refresh(left);this.merges++;this.emit('self.merges += 1  # Merge records/children without inserting a copied separator record.','Merge B+ records/children and repair the leaf chain; routing copies are not extra records.',parent,true);}this.refresh(parent);
    }
    plusErase(n,key){if(n.leaf)n.keys.splice(n.keys.indexOf(key),1);else{const i=upper(n.keys,key);this.plusErase(n.children[i],key);if(this.count(n.children[i])<this.t)this.repair(n,i);}this.refresh(n);this.emit('self.refresh(node)  # Refresh after B+ deletion.','Refresh separators after deletion; an ancestor may still need occupancy repair.',n,true);}
    remove(key){if(!this.contains(key))return false;if(this.plus){this.plusErase(this.root,key);if(!this.root.leaf&&this.root.children.length===1)this.root=this.root.children[0];if(this.root.leaf&&!this.root.keys.length)this.root=null;}else{this.erase(this.root,key);if(!this.root.keys.length)this.root=this.root.leaf?null:this.root.children[0];}return true;}
  }
  class Heap {
    constructor(values,minimum,event){this.data=[...values];this.minimum=minimum;this.event=event;this.comparisons=this.swaps=0;for(let i=Math.floor(values.length/2)-1;i>=0;i--)this.down(i);}
    emit(text,caption,indices=[]){this.event(text,caption,null,true,indices);}
    better(a,b){this.comparisons++;return this.minimum?a<b:a>b;}
    exchange(a,b){[this.data[a],this.data[b]]=[this.data[b],this.data[a]];this.swaps++;this.emit('self.swaps += 1','Exchange a child and parent along the one path under repair.',[a,b]);}
    down(i){while(2*i+1<this.data.length){let c=2*i+1;if(c+1<this.data.length&&this.better(this.data[c+1],this.data[c]))c++;if(!this.better(this.data[c],this.data[i]))break;this.exchange(i,c);i=c;}}
    push(v){this.data.push(v);this.emit('self.data.append(value)','Append at the next complete-tree array slot, then repair upward.',[this.data.length-1]);let i=this.data.length-1;while(i>0){const p=Math.floor((i-1)/2);if(!this.better(this.data[i],this.data[p]))break;this.exchange(i,p);i=p;}return null;}
    peek(){if(!this.data.length)throw new Error('empty heap');return this.data[0];}
    pop(){const result=this.peek(),last=this.data.pop();if(this.data.length){this.data[0]=last;this.emit('self.data[0] = last','Replace the removed priority root with the final item, then sift down.',[0]);this.down(0);}return result;}
    replace(v){const result=this.peek();this.data[0]=v;this.emit('self.data[0] = value','Replace the root without changing size, then repair its downward path.',[0]);this.down(0);return result;}
    pushpop(v){if(this.data.length&&this.better(this.data[0],v))return this.replace(v);this.emit('return value  # Incoming item itself wins priority; existing heap is unchanged.','The incoming item wins the pop immediately; existing storage stays unchanged.');return v;}
  }
  function graph(root,family){
    const nodes=[];function visit(n,depth){if(!n)return;const children=family==='btree'||family==='bplus'?n.children:[n.left,n.right];nodes.push({id:n.id,keys:n.keys?[...n.keys]:[n.key],children:children.map(c=>c?c.id:null),depth,leaf:n.leaf??(!n.left&&!n.right),height:n.height??null,red:n.red??null,next:n.next?.id??null,minimum:n.minimum??null});children.forEach(c=>visit(c,depth+1));}(Array.isArray(root)?root:[root]).forEach(n=>visit(n,0));return nodes;
  }
  function record(family,code,values,commands,degree=2){
    const isHeap=family==='min'||family==='max';validateRun(values,commands,isHeap);if((family==='btree'||family==='bplus')&&(!Number.isInteger(degree)||degree<2||degree>3))throw new Error('This page lab offers minimum degree 2 or 3.');
    const steps=[],outputs=[];let model=null,operation='initial construction';
    function emit(text,caption,root=null,changing=false,indices=[],stable=false,finished=false){
      if(!model)return;let nodes,roots;
      if(isHeap){nodes=model.data.map((key,i)=>({id:'slot'+i,keys:[key],children:[2*i+1,2*i+2].filter(j=>j<model.data.length).map(j=>'slot'+j),depth:Math.floor(Math.log2(i+1)),leaf:2*i+1>=model.data.length}));roots=nodes.length?['slot0']:[];}
      else{const view=stable?model.root:root;nodes=graph(view,family);roots=(Array.isArray(view)?view:[view]).filter(Boolean).map(n=>n.id);}
      const keys=isHeap?[...model.data]:stable?model.values():nodes.flatMap(n=>n.keys);
      const metrics=isHeap?{'Priority comparisons':model.comparisons,'Heap exchanges':model.swaps,'Live array slots':model.data.length}:{'Search-descent nodes/pages inspected':model.probes};
      if(family==='avl'||family==='red-black')metrics['Rotations']=model.rotations;
      if(family==='red-black')metrics['Three-node color flips']=model.flips;
      if(family==='btree'||family==='bplus')Object.assign(metrics,{'Page splits':model.splits,'Page merges':model.merges,'Sibling borrows':model.borrows});
      const selected=stable&&finished?nodes.map((_,i)=>i):[];
      K.capture(steps,code,text,{array:keys,values:keys,nodes,root:roots[0]??null,roots,activeIds:isHeap?indices.map(i=>'slot'+i):roots,family,degree,stable,finished,changing,outputs,metrics,operation,result:finished?keys:undefined,
        stats:isHeap?{comparisons:model.comparisons,swaps:model.swaps}:{probes:model.probes,rotations:model.rotations||0,flips:model.flips||0,splits:model.splits||0,merges:model.merges||0,borrows:model.borrows||0},
        caption,variables:`${operation}; ${isHeap?'array-backed complete tree':stable?'whole tree at an operation boundary':'local subtree; repair may still be in progress'}${family==='btree'||family==='bplus'?'; minimum degree='+degree:''}`,
        lanes:[{label:isHeap?'Logical heap tree · indices represent array slots, not allocated node objects':stable?'Whole linked tree · invariants restored at this boundary':'Actual local subtree · the caller has not necessarily reconnected its returned root',values:nodes.map(n=>n.keys.length?n.keys.join(' | '):'∅ keys'),labels:nodes.map(n=>n.id),checking:!changing&&!stable&&nodes.length?[0]:[],changing:changing&&nodes.length?[0]:[],done:selected,emptyMessage:stable?'Empty structure':'Empty returned subtree'},
          {label:isHeap?'Backing array · parent=(i-1)//2; children=2i+1,2i+2':family==='bplus'?'Leaf records at whole boundaries · local views can also contain routing copies':'Keys in this view · inorder at whole-operation boundaries',values:keys,checking:isHeap&&!changing?indices:[],changing:isHeap&&changing?indices:[],emptyMessage:'[]'},
          {label:'Command results · independent snapshots',values:outputs.map(v=>typeof v==='object'&&!Array.isArray(v)&&v!==null?v.error:K.py(v)),emptyMessage:'No commands completed yet'}]});
    }
    if(isHeap){model=new Heap([],family==='min',emit);model.data=[...values];emit('self.data, self.minimum = list(values), minimum','Copy the caller values into a complete-tree array. Bottom-up repairs build heap order.');for(let i=Math.floor(values.length/2)-1;i>=0;i--)model.down(i);emit('for index in range(len(self.data) // 2 - 1, -1, -1):','Bottom-up construction is complete; heap order does not imply global sorting.',null,false,[],true);}
    else{model=family==='btree'||family==='bplus'?new Multi(family==='bplus',degree,emit):new Binary(family,emit);emit(family==='btree'||family==='bplus'?'tree, results = Tree(degree), []':'tree, results = Tree(), []','Start with an empty ordered set.',null,false,[],true);for(const key of values){operation='initial insert '+key;model.add(key);emit('tree.add(key)','Initial insertion complete; the whole structure satisfies its family invariants.',null,false,[],true);}}
    for(const command of commands){const[op,...args]=command;operation=command.join(' ');let result;
      if(isHeap){try{if(op==='push')result=model.push(args[0]);else if(op==='pop')result=model.pop();else if(op==='peek')result=model.peek();else if(op==='replace')result=model.replace(args[0]);else if(op==='pushpop')result=model.pushpop(args[0]);else if(op==='size')result=model.data.length;else{model.data=[];result=null;}}catch(error){if(error.message!=='empty heap')throw error;result={error:'empty heap'};}}
      else if(op==='insert')result=model.add(args[0]);else if(op==='delete')result=model.remove(args[0]);else if(op==='contains')result=model.contains(args[0]);else if(op==='range')result=model.range(...args);else if(op==='inorder')result=model.values();else if(op==='size')result=model.values().length;else{model.root=null;result=null;}
      outputs.push(K.clone(result));emit(isHeap&&result?.error?'results.append({"error": str(error)})':'results.append(result)',`Command complete: ${K.py(result&&result.error?result.error:result)}. Whole-structure invariants are restored.`,null,false,[],true);
    }
    operation='run complete';emit(code.at(-1).trim(),'Return the actual structure and recorded command results.',null,false,[],true,true);return steps;
  }
  function render(player,step){
    if(!step?.nodes.length){player.orderedScroll=null;return;}const nodes=step.nodes,byId=new Map(nodes.map(n=>[n.id,n])),binary=['bst','avl','red-black'].includes(step.family),heap=['min','max'].includes(step.family),ranks=new Map();let next=0;
    function assign(id){const n=byId.get(id);if(binary||heap){if(n.children[0])assign(n.children[0]);ranks.set(id,next++);if(n.children[1])assign(n.children[1]);}else if(!n.children.length)ranks.set(id,next++);else{n.children.filter(Boolean).forEach(assign);ranks.set(id,(ranks.get(n.children[0])+ranks.get(n.children.at(-1)))/2);}}
    step.roots.forEach(assign);const spacing=binary||heap?82:214,width=Math.max(280,Math.max(next,1)*spacing),height=(Math.max(...nodes.map(n=>n.depth))+1)*114+20;
    const viewport=document.createElement('div');viewport.className='tree-viewport ordered-viewport';viewport.tabIndex=0;viewport.setAttribute('aria-label','Scrollable structure diagram; solid child links and dashed B+ leaf links');const board=document.createElement('div');board.className='tree-board ordered-board';board.style.width=width+'px';board.style.height=height+'px';
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width',width);svg.setAttribute('height',height);svg.setAttribute('aria-hidden','true');board.append(svg);
    const pos=n=>({x:(ranks.get(n.id)+.5)*spacing+(width-next*spacing)/2,y:n.depth*114+43});
    function edge(a,b,label,dashed=false){const line=document.createElementNS(svg.namespaceURI,'line');line.setAttribute('x1',a.x);line.setAttribute('y1',a.y+(dashed?0:32));line.setAttribute('x2',b.x);line.setAttribute('y2',b.y-(dashed?0:32));if(dashed)line.setAttribute('stroke-dasharray','5 4');svg.append(line);const text=document.createElementNS(svg.namespaceURI,'text');text.setAttribute('x',(a.x+b.x)/2+4);text.setAttribute('y',(a.y+b.y)/2-3);text.textContent=label;svg.append(text);}
    for(const n of nodes){const at=pos(n);n.children.forEach((id,i)=>{if(id&&byId.has(id))edge(at,pos(byId.get(id)),binary?(i?'R':'L'):String(i));});if(n.next&&byId.has(n.next))edge(at,pos(byId.get(n.next)),'next',true);
      const card=document.createElement('div');card.className='ordered-node'+(step.finished?' done':step.stable||!step.activeIds.includes(n.id)?'':step.changing?' changing':' checking');card.dataset.nodeId=n.id;if(step.family==='red-black')card.dataset.color=n.red?'red':'black';const wide=!binary&&!heap;card.style.width=(wide?Math.max(100,Math.min(190,n.keys.length*32+28)):78)+'px';card.style.left=(at.x-(wide?Math.max(100,Math.min(190,n.keys.length*32+28)):78)/2)+'px';card.style.top=(at.y-33)+'px';card.setAttribute('role','group');card.setAttribute('aria-label',`${n.id}: keys ${n.keys.join(',')}; children ${n.children.map(v=>v??'null').join(',')}${step.family==='red-black'?'; color '+(n.red?'red':'black'):''}${n.next?'; next '+n.next:''}`);
      const id=document.createElement('small');id.textContent=n.id;const value=document.createElement('b');value.textContent=n.keys.length?n.keys.join(' | '):'∅';const meta=document.createElement('small');meta.className='ordered-meta';meta.textContent=step.family==='avl'?'stored h='+n.height:step.family==='red-black'?n.red?'RED':'BLACK':wide?n.leaf?'leaf records':'routing page':heap?'array slot':'BST node';card.append(id,value,meta);board.append(card);
    }
    viewport.append(board);const row=player.stage.querySelector('.animation-lane .array-stage');row.replaceChildren(viewport);const prior=player.orderedScroll,active=nodes.filter(n=>step.activeIds.includes(n.id)).sort((a,b)=>b.depth-a.depth)[0],focus=pos(active||byId.get(step.root));
    if(prior&&step.stable&&prior.stable){viewport.scrollLeft=prior.left;viewport.scrollTop=prior.top;}else{viewport.scrollLeft=Math.max(0,focus.x-viewport.clientWidth/2);viewport.scrollTop=Math.max(0,focus.y-viewport.clientHeight/2);}player.orderedScroll={left:viewport.scrollLeft,top:viewport.scrollTop,stable:step.stable};viewport.addEventListener('scroll',()=>{player.orderedScroll={left:viewport.scrollLeft,top:viewport.scrollTop,stable:step.stable};});
  }
  window.OrderedKit={parseCommands,validateCommands,record,render};
})();
