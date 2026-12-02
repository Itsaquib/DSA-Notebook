/* Stack traces execute the selected representation or application on editable input. */
(() => {
  'use strict';
  const codes = {"list": ["class Stack:", "    def __init__(self):", "        self.items = []  # Right end is the top.", "", "    def push(self, value):", "        self.items.append(value)", "", "    def pop(self):", "        if not self.items:", "            raise IndexError(\"pop from empty stack\")", "        return self.items.pop()", "", "    def peek(self):", "        if not self.items:", "            raise IndexError(\"peek at empty stack\")", "        return self.items[-1]", "", "    def size(self):", "        return len(self.items)", "", "    def empty(self):", "        return not self.items", "", "def run_stack(values, commands):", "    stack = Stack()", "    for value in values:", "        stack.push(value)", "    results = []", "    for name, *args in commands:", "        try:", "            results.append(getattr(stack, name)(*args))", "        except IndexError as error:", "            results.append({\"error\": str(error)})  # Record underflow and continue.", "    return stack, results"], "linked": ["class Node:", "    def __init__(self, value):", "        self.value = value", "        self.next = None", "", "class Stack:", "    def __init__(self):", "        self.top = None", "        self.count = 0", "", "    def push(self, value):", "        node = Node(value)", "        node.next = self.top", "        self.top = node", "        self.count += 1", "", "    def pop(self):", "        if self.top is None:", "            raise IndexError(\"pop from empty stack\")", "        node = self.top", "        self.top = node.next", "        self.count -= 1", "        node.next = None  # Detach; other references may still retain it.", "        return node.value", "", "    def peek(self):", "        if self.top is None:", "            raise IndexError(\"peek at empty stack\")", "        return self.top.value", "", "    def size(self):", "        return self.count", "", "    def empty(self):", "        return self.top is None", "", "def run_stack(values, commands):", "    stack = Stack()", "    for value in values:", "        stack.push(value)", "    results = []", "    for name, *args in commands:", "        try:", "            results.append(getattr(stack, name)(*args))", "        except IndexError as error:", "            results.append({\"error\": str(error)})  # Record underflow and continue.", "    return stack, results"], "brackets": ["def balanced(text):", "    pairs = {')': '(', ']': '[', '}': '{'}", "    stack = []", "    for char in text:  # Contract: bracket characters only.", "        if char in \"([{\":", "            stack.append(char)", "        else:", "            if not stack:", "                return False", "            opening = stack.pop()", "            if opening != pairs[char]:", "                return False", "    return not stack"], "rpn": ["def evaluate(tokens):", "    stack = []", "    for token in tokens:", "        if token not in (\"+\", \"-\", \"*\", \"/\"):", "            stack.append(int(token))", "            continue", "        if len(stack) < 2:", "            raise ValueError(\"operator needs two operands\")", "        right = stack.pop()  # Top is the right operand.", "        left = stack.pop()", "        if token == \"+\":", "            value = left + right", "        elif token == \"-\":", "            value = left - right", "        elif token == \"*\":", "            value = left * right", "        else:", "            quotient = abs(left) // abs(right)  # Zero raises ZeroDivisionError.", "            value = -quotient if (left < 0) != (right < 0) else quotient", "        stack.append(value)", "    if len(stack) != 1:", "        raise ValueError(\"expression must leave one result\")", "    return stack[0]"]};
  class Underflow extends Error {}
  const arities = { push:1, pop:0, peek:0, size:0, empty:0 };
  function parseValues(text) {
    const raw=String(text).trim();if(raw==='[]')return [];
    const body=raw.startsWith('[')&&raw.endsWith(']')?raw.slice(1,-1).trim():raw;
    if(!body||!/^[-]?\d+(?:\s*(?:,\s*|\s+)-?\d+)*$/.test(body))throw new Error('Enter integers separated by commas or spaces, or [] for an empty stack.');
    const values=body.split(/[\s,]+/).map(Number);
    if(values.length>8||values.some(v=>!Number.isInteger(v)||Math.abs(v)>99))throw new Error('Use up to 8 starting integers from -99 to 99.');
    return values;
  }
  function parseCommands(text) {
    const raw=String(text).trim();if(raw==='[]')return [];
    const rows=raw.split(/[;\n]/).map(s=>s.trim()).filter(Boolean);
    if(!rows.length||rows.length>20)throw new Error('Use 1 to 20 commands, or [] for no commands.');
    return rows.map((row,i)=>{
      const [name,...args]=row.split(/\s+/);
      if(!Object.hasOwn(arities,name)||args.length!==arities[name]||args.some(s=>!/^[-]?\d+$/.test(s)))throw new Error(`Command ${i+1}: use push v, pop, peek, size, or empty.`);
      return [name,...args.map(Number)];
    });
  }
  function validateCommands(values,commands) {
    if(!Array.isArray(values)||values.length>8||values.some(v=>!Number.isInteger(v)||Math.abs(v)>99))throw new Error('Use up to 8 starting integers from -99 to 99.');
    if(!Array.isArray(commands)||commands.length>20)throw new Error('Use up to 20 commands.');
    let size=values.length;
    commands.forEach((command,i)=>{
      if(!Array.isArray(command)||!Object.hasOwn(arities,command[0])||command.length!==arities[command[0]]+1||command.slice(1).some(v=>!Number.isInteger(v)||Math.abs(v)>99))throw new Error(`Command ${i+1}: invalid operation or value outside -99..99.`);
      if(command[0]==='push')size++;if(command[0]==='pop'&&size)size--;
      if(size>10)throw new Error(`Command ${i+1}: the playground supports at most 10 live values.`);
    });
  }
  function parseBrackets(text) {
    if(typeof text!=='string'||text.length>24||/[^()[\]{}]/.test(text))throw new Error('Use up to 24 bracket characters: ()[]{}. Blank text is valid; spaces are not part of this contract.');
    return text;
  }
  function parseTokens(text) {
    const raw=String(text).trim();
    if(!raw)throw new Error('Enter postfix tokens, such as 2 3 +.');
    const tokens=raw.split(/\s+/);
    if(tokens.length>20||tokens.some(t=>!['+','-','*','/'].includes(t)&&(!/^-?\d+$/.test(t)||Math.abs(Number(t))>999)))throw new Error('Use up to 20 whitespace-separated integer tokens from -999 to 999 and operators + - * /.');
    return tokens;
  }
  const stackLane=(values,state={})=>({label:'Stack interface · TOP is shown above the BOTTOM',values:[...values],labels:values.map((_,i)=>values.length===1?'TOP / BOTTOM':i===values.length-1?'TOP':i===0?'BOTTOM':`depth ${i+1}`),checking:[...(state.checking||[])],changing:[...(state.changing||[])],done:[...(state.done||[])],emptyMessage:'Empty stack · no top value'});
  function recordCommands(kind,values,commands) {
    if(!['list','linked'].includes(kind))throw new Error('Choose the list or linked representation.');
    validateCommands(values,commands);
    const code=codes[kind],steps=[],outputs=[],items=[],nodes=[];
    let top=null,count=0,pushes=0,pops=0,peeks=0,underflows=0,peak=0,method='',operation='Create empty stack',latest='No command result yet.';
    const ident=node=>node?node.id:null;
    function logical(){if(kind==='list')return [...items];const result=[];for(let node=top;node;node=node.next)result.push(node.value);return result.reverse();}
    function line(text){const start=code.findIndex(s=>s.startsWith(`    def ${method}(`));let end=code.findIndex((s,i)=>i>start&&(s.startsWith('    def ')||s.startsWith('def ')));if(end<0)end=code.length;const scoped=start<0?-1:code.findIndex((s,i)=>i>start&&i<end&&s===text);const index=scoped<0?code.indexOf(text):scoped;if(index<0)throw new Error(`Missing Python line: ${text}`);return index+1;}
    function add(text,caption,state={},boundary=false){
      const valuesNow=logical(),depth=valuesNow.length;peak=Math.max(peak,depth);
      steps.push({array:[...valuesNow],line:line(text),caption,variables:`${operation} · size=${depth}${kind==='linked'?`, top=${ident(top)||'None'}`:''} · ${latest}`,boundary,
        outputs:outputs.map(v=>v&&typeof v==='object'?{...v}:v),top:ident(top),count,values:[...valuesNow],pushes,pops,peeks,underflows,peak,
        nodes:nodes.map(node=>({id:node.id,value:node.value,next:ident(node.next),alive:node.alive})),
        metrics:{'Pushes completed':pushes,'Successful pops':pops,'Peeks completed':peeks,'Underflows caught':underflows,'Peak stack depth':peak},
        lanes:[stackLane(valuesNow,state),kind==='list'?{label:'Backing Python list · right end is TOP (same values, another view)',values:[...items],labels:items.map((_,i)=>`index ${i}`),checking:[...(state.checking||[])],changing:[...(state.changing||[])],done:[...(state.done||[])],emptyMessage:'[] · no stored references'}:{label:`Linked representation · top → ${ident(top)||'None'} · fields define order`,values:nodes.filter(n=>n.alive||n.id===state.removed).map(n=>`value ${n.value}\nnext → ${ident(n.next)||'None'}${n.alive?'':'\ndetached'}`),labels:nodes.filter(n=>n.alive||n.id===state.removed).map(n=>n.id),changing:nodes.filter(n=>n.alive||n.id===state.removed).map((n,i)=>n.id===state.changedNode?i:-1).filter(i=>i>=0),emptyMessage:'No live nodes'}]});
    }
    function push(value){method='push';
      if(kind==='list'){items.push(value);pushes++;add('        self.items.append(value)',`Append ${value} at the right end; it becomes top.`,{changing:[items.length-1]});}
      else{const node={id:`N${nodes.length}`,value,next:null,alive:true};nodes.push(node);add('        node = Node(value)',`Allocate ${node.id} with value ${value}.`,{changedNode:node.id});node.next=top;add('        node.next = self.top',`Point ${node.id}.next to the old top ${ident(top)||'None'}.`,{changedNode:node.id});top=node;add('        self.top = node',`Move top to ${node.id}.`,{changing:[logical().length-1],changedNode:node.id});count++;pushes++;add('        self.count += 1',`Size becomes ${count}.`);}
      return null;
    }
    function access(name){method=name;const valuesNow=logical(),empty=!valuesNow.length;
      add(kind==='list'?'        if not self.items:':'        if self.top is None:',empty?'There is no top value.':'The stack is nonempty.',{checking:empty?[]:[valuesNow.length-1]});
      if(empty){const message=name==='pop'?'pop from empty stack':'peek at empty stack';add(`            raise IndexError("${message}")`,`Raise IndexError: ${message}. Nothing is removed.`);throw new Underflow(message);}
      if(name==='peek'){peeks++;const result=valuesNow.at(-1);add(kind==='list'?'        return self.items[-1]':'        return self.top.value',`Peek returns ${result} and leaves the stack unchanged.`,{done:[valuesNow.length-1]});return result;}
      let result;
      if(kind==='list'){result=items.pop();pops++;add('        return self.items.pop()',`Pop removes and returns the newest value, ${result}.`);}
      else{const node=top;result=node.value;add('        node = self.top',`Keep a reference to removed top ${node.id}.`,{checking:[valuesNow.length-1]});top=node.next;add('        self.top = node.next','The next node becomes top.');count--;add('        self.count -= 1',`Size becomes ${count}.`);node.next=null;add('        node.next = None  # Detach; other references may still retain it.',`Detach ${node.id} from the chain.`,{changedNode:node.id});node.alive=false;pops++;add('        return node.value',`Return removed value ${result}.`,{removed:node.id});}
      return result;
    }
    if(kind==='list')add('        self.items = []  # Right end is the top.','Create an empty backing list.',{},true);
    else{add('        self.top = None','Start with no top node.');add('        self.count = 0','Stored count starts at zero.',{},true);}
    values.forEach((value,i)=>{operation=`Starting value ${i+1}: push ${value}`;push(value);add('        stack.push(value)','Initial values are pushed bottom to top; construction counts are included.',{},true);});
    commands.forEach(([name,...args],i)=>{operation=`Command ${i+1}: ${name}${args.length?' '+args.join(' '):''}`;let result;
      try{if(name==='push')result=push(args[0]);else if(name==='pop'||name==='peek')result=access(name);else{method=name;if(name==='size'){result=logical().length;add(kind==='list'?'        return len(self.items)':'        return self.count',`Return size ${result}.`);}else{result=logical().length===0;add(kind==='list'?'        return not self.items':'        return self.top is None',`Return ${result?'True':'False'} for empty.`);}}}
      catch(failure){if(!(failure instanceof Underflow))throw failure;underflows++;result={error:failure.message};add('        except IndexError as error:','The demonstration driver catches this underflow and continues with the next command.');}
      outputs.push(result);latest=result&&typeof result==='object'?`IndexError: ${result.error}`:`${name} returned ${result===null?'None':typeof result==='boolean'?(result?'True':'False'):result}`;
      add(result&&typeof result==='object'?'            results.append({"error": str(error)})  # Record underflow and continue.':'            results.append(getattr(stack, name)(*args))',`${operation} complete. ${latest}.`,{},true);
    });
    operation='All commands complete';add('    return stack, results','Return the stack and the command-result log.',{},true);return steps;
  }
  function applicationTrace(source,label){
    const steps=[];let pushes=0,pops=0,pairs=0,operators=0,examined=0,peak=0;
    return {steps,push(){pushes++;},pop(){pops++;},pair(){pairs++;},operator(){operators++;},examine(){examined++;},
      add(line,caption,stack,state={}){peak=Math.max(peak,stack.length);steps.push({array:[...source],line,caption,variables:state.variables||'',result:state.result,finished:Boolean(state.finished),values:[...stack],pushes,pops,pairs,operators,examined,peak,
        metrics:{'Items examined':examined,'Pushes':pushes,'Pops':pops,'Pair comparisons':pairs,'Operators evaluated':operators,'Peak stack depth':peak},
        lanes:[stackLane(stack,{checking:state.stackChecking||[],changing:state.stackChanging||[],done:state.stackDone||[]}),{label,values:[...source],checking:[...(state.checking||[])],done:[...(state.done||[])],emptyMessage:'Empty input'}]});}
    };
  }
  function recordBrackets(text){
    parseBrackets(text);const source=Array.from(text),t=applicationTrace(source,'Bracket input · original positions'),stack=[],pairs={')':'(',']':'[','}':'{'};
    t.add(1,'Match each closer against the most recent unmatched opener.',stack);t.add(2,'Create the three allowed closing-to-opening pairs.',stack);t.add(3,'Start with no unmatched openings.',stack);
    for(let i=0;i<source.length;i++){
      const char=source[i];t.examine();t.add(4,`Read ${char} at position ${i}.`,stack,{checking:[i]});
      t.add(5,'Is this an opening bracket?',stack,{checking:[i]});
      if('([{'.includes(char)){stack.push(char);t.push();t.add(6,`Push ${char}; it must be closed before earlier openings.`,stack,{checking:[i],stackChanging:[stack.length-1]});}
      else{
        t.add(8,'A closer requires an unmatched opener.',stack,{checking:[i],stackChecking:stack.length?[stack.length-1]:[]});
        if(!stack.length){t.add(9,'There is no opener for this closer. Return False.',stack,{checking:[i],result:false,finished:true});return t.steps;}
        const opening=stack.pop();t.pop();t.add(10,`Pop the latest opener ${opening}.`,stack,{checking:[i],variables:`opening=${opening}`});
        t.pair();t.add(11,`Does ${opening} match the required ${pairs[char]}?`,stack,{checking:[i],variables:`opening=${opening}, expected=${pairs[char]}`});
        if(opening!==pairs[char]){t.add(12,'The nesting is crossed or the types differ. Return False.',stack,{checking:[i],result:false,finished:true});return t.steps;}
      }
    }
    t.add(13,stack.length?'Unclosed openings remain. Return False.':'All openings were matched in LIFO order. Return True.',stack,{done:source.map((_,i)=>i),result:stack.length===0,finished:true});return t.steps;
  }
  function recordRPN(tokens){
    if(!Array.isArray(tokens))throw new Error('Enter a token sequence.');
    parseTokens(tokens.join(' '));
    const t=applicationTrace(tokens,'Postfix tokens · original positions'),stack=[];
    const shown=()=>stack.map(String);
    t.add(1,'Evaluate postfix: each operator follows its two operands.',shown());t.add(2,'Start with an empty operand stack.',shown());
    for(let i=0;i<tokens.length;i++){
      const token=tokens[i];t.examine();t.add(3,`Read token ${token}.`,shown(),{checking:[i]});
      t.add(4,'Is this a number rather than an operator?',shown(),{checking:[i]});
      if(!['+','-','*','/'].includes(token)){stack.push(BigInt(token));t.push();t.add(5,`Push integer ${token}.`,shown(),{checking:[i],stackChanging:[stack.length-1]});t.add(6,'Continue with the next token.',shown());continue;}
      t.add(7,'Check that two operands are available.',shown());
      if(stack.length<2)throw new Error(`Token ${i+1}: operator ${token} needs two operands.`);
      const right=stack.pop();t.pop();t.add(9,`First pop is the RIGHT operand: ${right}.`,shown(),{variables:`right=${right}`});
      const left=stack.pop();t.pop();t.add(10,`Second pop is the LEFT operand: ${left}.`,shown(),{variables:`left=${left}, right=${right}`});
      let value;
      if(token==='+'){value=left+right;t.operator();t.add(12,`${left} + ${right} = ${value}.`,shown(),{variables:`left=${left}, right=${right}`});}
      if(token==='-'){value=left-right;t.operator();t.add(14,`${left} − ${right} = ${value}.`,shown(),{variables:`left=${left}, right=${right}`});}
      if(token==='*'){value=left*right;t.operator();t.add(16,`${left} × ${right} = ${value}.`,shown(),{variables:`left=${left}, right=${right}`});}
      if(token==='/'){
        if(right===0n)throw new Error(`Token ${i+1}: division by zero is not defined.`);
        const quotient=(left<0n?-left:left)/(right<0n?-right:right);t.add(18,`Divide absolute values: quotient magnitude ${quotient}.`,shown(),{variables:`left=${left}, right=${right}`});
        value=(left<0n)!==(right<0n)?-quotient:quotient;t.operator();t.add(19,`Restore the sign and truncate toward zero: ${value}.`,shown());
      }
      stack.push(value);t.push();t.add(20,`Push the intermediate result ${value}.`,shown(),{checking:[i],stackChanging:[stack.length-1]});
    }
    t.add(21,'Exactly one result must remain.',shown());
    if(stack.length!==1)throw new Error('A complete postfix expression must leave exactly one result.');
    t.add(23,`Return integer ${stack[0]}.`,shown(),{done:tokens.map((_,i)=>i),stackDone:[0],result:String(stack[0]),finished:true});return t.steps;
  }
  const solutions = [
  {
    "title": "Valid Parentheses",
    "difficulty": "Easy",
    "slug": "valid-parentheses",
    "problem": "Given only ()[]{}, return whether every opener is closed by the right type in properly nested order. Empty text is valid; the whole string must be balanced.",
    "hints": [
      "The next closer must match the latest unmatched opener.",
      "Equal counts do not prove correct nesting: ([)] is invalid."
    ],
    "brute": "Repeatedly remove adjacent matching pairs until the string stops changing. Fully balanced text can be reduced to empty, but nested input can require many full scans.",
    "bruteCode": "def valid_parentheses(text):\n    while True:\n        reduced = text.replace(\"()\", \"\").replace(\"[]\", \"\").replace(\"{}\", \"\")\n        if reduced == text:\n            return not reduced\n        text = reduced",
    "bruteCost": "O(n²) worst-case time for deeply nested n-character input; O(n) temporary string storage and boolean output. Repeated immutable replacements copy text.",
    "optimal": "Store unmatched opening brackets in a stack. On a closer, reject an empty stack or a different top type; after the scan, no unmatched opener may remain.",
    "optimalCode": "def valid_parentheses(text):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for char in text:\n        if char in \"([{\":\n            stack.append(char)\n        elif not stack or stack.pop() != pairs[char]:\n            return False\n    return not stack",
    "optimalCost": "O(n) amortized total time with Python-list stack operations and O(n) auxiliary storage. Each bracket is handled once; the bracket alphabet has fixed size and output is boolean.",
    "trace": [
      [
        "([])",
        "push (, then [",
        "top is ["
      ],
      [
        "]",
        "pop [ and match its type",
        "top is ("
      ],
      [
        ")",
        "pop ( and match",
        "empty → True"
      ]
    ],
    "edges": "An unmatched first closer, leftover opener, or crossed pair returns False. Characters outside the stated bracket alphabet are outside this function’s contract.",
    "follow": "What would change if brackets appeared inside quoted strings or comments? A real parser needs lexical rules before applying this simple matching algorithm."
  },
  {
    "title": "Baseball Game",
    "difficulty": "Easy",
    "slug": "baseball-game",
    "problem": "Process integer score tokens plus C (cancel latest), D (double latest), and + (sum latest two). Return the sum of valid scores; the official input guarantees enough prior scores, and our functions raise ValueError otherwise.",
    "hints": [
      "Cancellation always targets the most recent valid round.",
      "Keeping cancelled history forces searches that a stack can avoid."
    ],
    "brute": "Keep every historical round with an active flag. Search backward for the latest active rounds whenever an operation needs them, marking cancellations rather than removing them.",
    "bruteCode": "def baseball_score(operations):\n    history = []\n    def recent(count):\n        indexes = []\n        for i in range(len(history) - 1, -1, -1):\n            if history[i][1]:\n                indexes.append(i)\n                if len(indexes) == count:\n                    return indexes\n        raise ValueError(\"not enough prior scores\")\n    for token in operations:\n        if token == \"C\":\n            history[recent(1)[0]][1] = False\n        elif token == \"D\":\n            history.append([2 * history[recent(1)[0]][0], True])\n        elif token == \"+\":\n            a, b = recent(2)\n            history.append([history[a][0] + history[b][0], True])\n        else:\n            history.append([int(token), True])\n    return sum(value for value, active in history if active)",
    "bruteCost": "O(n²) worst-case time and O(n) auxiliary history for n tokens, plus scalar output. Many cancellations make repeated backward scans cross an increasing number of inactive rounds.",
    "optimal": "Keep only valid scores in a stack. The latest round is at the end, so cancelling pops it and D/+ read the last one or two values directly.",
    "optimalCode": "def baseball_score(operations):\n    scores = []\n    for token in operations:\n        if token == \"C\":\n            if not scores:\n                raise ValueError(\"not enough prior scores\")\n            scores.pop()\n        elif token == \"D\":\n            if not scores:\n                raise ValueError(\"not enough prior scores\")\n            scores.append(2 * scores[-1])\n        elif token == \"+\":\n            if len(scores) < 2:\n                raise ValueError(\"not enough prior scores\")\n            scores.append(scores[-1] + scores[-2])\n        else:\n            scores.append(int(token))\n    return sum(scores)",
    "optimalCost": "O(n) amortized total time and O(n) worst-case stack storage; the final sum visits at most n surviving rounds. Output is one integer; large scores add integer digit-dependent costs.",
    "trace": [
      [
        "5,2,C",
        "push 5, push 2, cancel 2",
        "[5]"
      ],
      [
        "D",
        "double latest score 5",
        "[5,10]"
      ],
      [
        "+",
        "sum latest two: 15",
        "[5,10,15] → total 30"
      ]
    ],
    "edges": "Negative and zero scores are valid. Empty operations give 0; C/D without a prior score and + without two prior scores raise ValueError.",
    "follow": "Does the score history need arbitrary deletion? The stack works because cancellation is restricted to the latest valid round."
  },
  {
    "title": "Evaluate Reverse Polish Notation",
    "difficulty": "Medium",
    "slug": "evaluate-reverse-polish-notation",
    "problem": "Evaluate postfix tokens containing integers and + - * /. Each operator uses the two latest operands; integer division truncates toward zero. Reject incomplete expressions; division by zero raises ZeroDivisionError.",
    "hints": [
      "For subtraction, the first pop is the right operand.",
      "Negative division must truncate toward zero, not round down."
    ],
    "brute": "Repeatedly find the first operator, replace its two preceding numeric operands and itself with the result, then restart the scan. This reduces a valid expression but repeatedly scans and shifts a token list.",
    "bruteCode": "def apply_operator(left, right, operator):\n    if operator == \"+\":\n        return left + right\n    if operator == \"-\":\n        return left - right\n    if operator == \"*\":\n        return left * right\n    if operator == \"/\":\n        quotient = abs(left) // abs(right)  # Zero raises ZeroDivisionError.\n        return -quotient if (left < 0) != (right < 0) else quotient\n    raise ValueError(\"unknown operator\")\n\ndef evaluate_rpn(tokens):\n    work = list(tokens)\n    if not work:\n        raise ValueError(\"empty expression\")\n    while len(work) > 1:\n        for i, token in enumerate(work):\n            if token in (\"+\", \"-\", \"*\", \"/\"):\n                if i < 2:\n                    raise ValueError(\"operator needs two operands\")\n                result = apply_operator(int(work[i - 2]), int(work[i - 1]), token)\n                work[i - 2:i + 1] = [str(result)]\n                break\n        else:\n            raise ValueError(\"expression must leave one result\")\n    return int(work[0])",
    "bruteCost": "O(n²) worst-case token work and O(n) auxiliary list/string slots for n tokens under fixed-size-value arithmetic. Decimal conversion and large-integer costs depend on digits; output is scalar.",
    "optimal": "Scan once with an operand stack. Push numbers; pop right then left for an operator, evaluate, and push the intermediate result. Exactly one value must remain at the end.",
    "optimalCode": "def apply_operator(left, right, operator):\n    if operator == \"+\":\n        return left + right\n    if operator == \"-\":\n        return left - right\n    if operator == \"*\":\n        return left * right\n    if operator == \"/\":\n        quotient = abs(left) // abs(right)  # Zero raises ZeroDivisionError.\n        return -quotient if (left < 0) != (right < 0) else quotient\n    raise ValueError(\"unknown operator\")\n\ndef evaluate_rpn(tokens):\n    stack = []\n    for token in tokens:\n        if token not in (\"+\", \"-\", \"*\", \"/\"):\n            stack.append(int(token))\n            continue\n        if len(stack) < 2:\n            raise ValueError(\"operator needs two operands\")\n        right = stack.pop()\n        left = stack.pop()\n        stack.append(apply_operator(left, right, token))\n    if len(stack) != 1:\n        raise ValueError(\"expression must leave one result\")\n    return stack[0]",
    "optimalCost": "O(n) amortized token work with O(n) auxiliary operand slots and scalar output in the fixed-size-value model. Each token is read once; each pushed value is popped at most once.",
    "trace": [
      [
        "2 3 4 * +",
        "push 2,3,4",
        "[2,3,4]"
      ],
      [
        "*",
        "right=4, left=3; push 12",
        "[2,12]"
      ],
      [
        "+",
        "right=12, left=2; push 14",
        "[14] → return 14"
      ]
    ],
    "edges": "A single number is a complete expression. 7 -3 / returns -2; 2 5 - returns -3. Empty, too few operands, or extra leftover values raise ValueError.",
    "follow": "Why avoid int(left / right) for exact huge integers? Converting to floating point can lose precision or overflow; absolute integer division plus a sign preserves exact truncation."
  },
  {
    "title": "Min Stack",
    "difficulty": "Medium",
    "slug": "min-stack",
    "problem": "Design push, pop, top, and get_min. Our complete standalone class uses snake_case, pop returns the removed value, and empty pop/top/get_min raises IndexError; a platform may name get_min as getMin.",
    "hints": [
      "Calling min on every query scans the stack.",
      "Save the minimum of the whole prefix alongside each pushed value."
    ],
    "brute": "Store values normally and scan all of them when the current minimum is requested. This is correct but makes frequent get_min calls expensive.",
    "bruteCode": "class MinStack:\n    def __init__(self):\n        self.values = []\n    def push(self, value):\n        self.values.append(value)\n    def pop(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values.pop()\n    def top(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values[-1]\n    def get_min(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return min(self.values)",
    "bruteCost": "get_min is O(n) time for n live values; top is O(1), and Python-list push/pop are O(1) amortized. Storage is O(n) values; each query returns a scalar.",
    "optimal": "Save (value, minimum-so-far) at each depth. Popping exposes the previous depth’s saved minimum, including when two equal minima were pushed.",
    "optimalCode": "class MinStack:\n    def __init__(self):\n        self.values = []\n    def push(self, value):\n        minimum = value if not self.values else min(value, self.values[-1][1])\n        self.values.append((value, minimum))\n    def pop(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values.pop()[0]\n    def top(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values[-1][0]\n    def get_min(self):\n        if not self.values:\n            raise IndexError(\"empty stack\")\n        return self.values[-1][1]",
    "optimalCost": "top/get_min are O(1) worst-case; push/pop are O(1) amortized with a Python-list representation, with possible O(n) individual resize cost. Storage is O(n) pairs, including O(n) minimum metadata; query output is scalar.",
    "trace": [
      [
        "push 3, push 1, push 1",
        "store (3,3),(1,1),(1,1)",
        "minimum 1"
      ],
      [
        "pop once",
        "remove one (1,1)",
        "minimum still 1"
      ],
      [
        "pop again",
        "expose (3,3)",
        "minimum returns to 3"
      ]
    ],
    "edges": "Duplicate minima must survive one duplicate being popped. Negative values and zero work; all three empty read/removal operations raise IndexError.",
    "follow": "A second stack storing only new minima can also work, but equal minima need counts or repeated entries so one pop does not discard a minimum that is still present."
  },
  {
    "title": "Largest Rectangle in Histogram",
    "difficulty": "Hard",
    "slug": "largest-rectangle-in-histogram",
    "problem": "Given nonnegative bar heights of width 1, return the maximum rectangular area under consecutive bars. Empty input returns 0.",
    "hints": [
      "A rectangle’s height is limited by the shortest bar in its interval.",
      "Keep unresolved bars ordered by height; a lower bar settles earlier heights."
    ],
    "brute": "For every left endpoint, extend right while maintaining the minimum height seen. Check that minimum times interval width.",
    "bruteCode": "def largest_rectangle(heights):\n    best = 0\n    for left in range(len(heights)):\n        minimum = heights[left]\n        for right in range(left, len(heights)):\n            minimum = min(minimum, heights[right])\n            best = max(best, minimum * (right - left + 1))\n    return best",
    "bruteCost": "O(n²) time, O(1) auxiliary state, and scalar output. There are n(n+1)/2 intervals, with constant work per extension.",
    "optimal": "A monotonic stack keeps indexes whose heights are strictly increasing. At a lower or equal height, pop settled bars and measure their widths using the new top as the left boundary; a final -1 sentinel flushes all remaining nonnegative heights.",
    "optimalCode": "def largest_rectangle(heights):\n    stack = []\n    best = 0\n    for right in range(len(heights) + 1):\n        current = heights[right] if right < len(heights) else -1\n        while stack and heights[stack[-1]] >= current:\n            height = heights[stack.pop()]\n            left = stack[-1] if stack else -1\n            width = right - left - 1\n            best = max(best, height * width)\n        if right < len(heights):\n            stack.append(right)\n    return best",
    "optimalCost": "O(n) worst-case total time and O(n) auxiliary indexes, with scalar output. Every index is pushed once and popped once; an individual loop iteration can still pop many indexes.",
    "trace": [
      [
        "[2,1,5,6,2,3]",
        "at right=4, height drops to 2",
        "pop height 6: width 1, area 6"
      ],
      [
        "pop height 5",
        "left boundary index 1, right boundary 4",
        "width 2, area 10"
      ],
      [
        "finish with sentinel",
        "settle remaining bars",
        "best area 10"
      ]
    ],
    "edges": "All equal, all zero, increasing, decreasing, empty, and one-bar inputs work. The >= rule removes older equal heights while allowing the newer index to inherit the earlier usable left boundary.",
    "follow": "This ordered-stack technique returns in the monotonic-stack lesson. Explain the boundary invariant and each index’s lifetime before calling the nested loops quadratic."
  }
];
  const practice = [["Valid Parentheses", "Easy", "valid-parentheses", "Match the latest opener"], ["Baseball Game", "Easy", "baseball-game", "Undo the latest valid round"], ["Backspace String Compare", "Easy", "backspace-string-compare", "Compare editing histories"], ["Remove Outermost Parentheses", "Easy", "remove-outermost-parentheses", "Track nesting depth"], ["Evaluate Reverse Polish Notation", "Medium", "evaluate-reverse-polish-notation", "Right operand pops first"], ["Min Stack", "Medium", "min-stack", "Save prefix metadata"], ["Decode String", "Medium", "decode-string", "Pause and resume nested text"], ["Daily Temperatures", "Medium", "daily-temperatures", "Unresolved earlier positions"], ["Largest Rectangle in Histogram", "Hard", "largest-rectangle-in-histogram", "Ordered boundaries"], ["Basic Calculator", "Hard", "basic-calculator", "Nested expression state"]];
  const quiz = [{"question": "Push 4, then 8, then pop once. What is returned?", "options": ["4", "8", "The number of values"], "correct": 1, "why": "Last in, first out: 8 was pushed most recently. The older value 4 remains below it."}, {"question": "How does peek differ from pop?", "options": ["Peek reads top without removing it", "Peek removes the bottom value", "They always do exactly the same thing"], "correct": 0, "why": "Both inspect the accessible end, but only pop removes it. This lesson\u2019s empty peek/pop raises IndexError, which the command driver records and catches."}, {"question": "For postfix 2 5 -, which operation is evaluated?", "options": ["5 - 2", "2 - 5", "2 + 5"], "correct": 1, "why": "The first pop is the right operand 5; the second is the left operand 2. Operand order matters for subtraction and division."}, {"question": "Which statement about a Python-list-backed stack is accurate?", "options": ["Every push is guaranteed worst-case O(1)", "Push is O(1) amortized; an individual resize can take O(n)", "Push must always shift every element"], "correct": 1, "why": "Using the right end avoids front shifts. Occasional resizing creates a linear single operation, while a sequence of end updates has constant amortized cost."}, {"question": "Why are equal opening/closing counts insufficient for valid brackets?", "options": ["Python cannot count brackets", "The order and bracket types can still cross, as in ([)]", "A stack requires all inputs to be sorted"], "correct": 1, "why": "Nesting requires each closer to match the most recent unmatched opener. Equal totals alone do not enforce that LIFO order."}];
  function renderSolutions() {
    const e = window.DSA.escape;
    const block = (code, label) => `<div class="code-block"><div class="code-heading">PYTHON / ${label}</div><pre><code>${e(code)}</code></pre></div>`;
    document.getElementById('stacks-solutions').innerHTML = solutions.map((solution, index) => `<details class="problem" ${index === 0 ? 'open' : ''}><summary><span class="difficulty ${solution.difficulty.toLowerCase()}">${solution.difficulty}</span><h3>${e(solution.title)}</h3></summary><div class="problem-body"><p>${e(solution.problem)}</p><a class="button secondary small" href="https://leetcode.com/problems/${solution.slug}/" target="_blank" rel="noopener noreferrer">Official problem</a>${solution.hints.map((hint, i) => `<details class="hint"><summary>Reveal hint ${i + 1}</summary><p>${e(hint)}</p></details>`).join('')}<h4>Start with brute force</h4><p>${e(solution.brute)}</p>${block(solution.bruteCode, 'BRUTE FORCE')}<p><strong>Cost and why:</strong> ${e(solution.bruteCost)}</p><h4>A more efficient approach</h4><p>${e(solution.optimal)}</p>${solution.picture ? `<pre class="partition-picture" aria-label="A valid partition of two sorted lists">${e(solution.picture)}</pre><p>${e(solution.extra)}</p>` : ''}${block(solution.optimalCode, 'IMPROVED SOLUTION')}<p><strong>Cost and why:</strong> ${e(solution.optimalCost)}</p><h4>Dry run</h4><div class="table-scroll"><table><thead><tr><th>Step</th><th>Reason / working state</th><th>Result so far</th></tr></thead><tbody>${solution.trace.map(row => `<tr>${row.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><strong>Edge cases:</strong> ${e(solution.edges)}</p><p><strong>Likely follow-up:</strong> ${e(solution.follow)}</p></div></details>`).join('');
    document.getElementById('stacks-practice').innerHTML = practice.map(([title, difficulty, slug, pattern]) => `<li><span class="difficulty ${difficulty.toLowerCase()}">${difficulty}</span><a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener noreferrer">${e(title)}</a><small>${e(pattern)}</small></li>`).join('');
  }
  function setupQuiz() {
    const e = window.DSA.escape, store = window.DSA.storage;
    let saved = store.read('dsa-stacks-quiz-v1', []);
    if (!Array.isArray(saved)) saved = [];
    let answers = quiz.map((question, i) => Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] < question.options.length ? saved[i] : null);
    const holder = document.getElementById('stacks-quiz');
    function update() {
      let correct = 0, attempted = 0;
      quiz.forEach((question, i) => {
        const feedback = document.getElementById(`stacks-feedback-${i}`);
        if (answers[i] === null) { feedback.className = 'quiz-feedback'; feedback.textContent = ''; return; }
        const right = answers[i] === question.correct; attempted++; if (right) correct++;
        feedback.className = `quiz-feedback ${right ? 'correct' : 'incorrect'}`;
        feedback.textContent = `${right ? 'Correct!' : 'Try again — here is the clue.'} ${question.why}`;
      });
      document.getElementById('stacks-quiz-summary').textContent = `${correct} / 5 correct · ${attempted} / 5 answered${correct === 5 ? ' · You can explain LIFO!' : ''}`;
    }
    function render() {
      holder.innerHTML = quiz.map((question, i) => `<fieldset class="quiz-question"><legend>${i + 1}. ${e(question.question)}</legend><div class="quiz-options">${question.options.map((option, choice) => `<label class="quiz-option"><input type="radio" name="stacks-quiz-${i}" data-question="${i}" value="${choice}" ${answers[i] === choice ? 'checked' : ''}><span>${e(option)}</span></label>`).join('')}</div><div class="quiz-feedback" id="stacks-feedback-${i}" aria-live="polite"></div></fieldset>`).join('');
      update();
    }
    holder.addEventListener('change', event => {
      const input = event.target; if (!input.matches('input[data-question]')) return;
      answers[Number(input.dataset.question)] = Number(input.value); update();
      document.getElementById('stacks-quiz-saved').textContent = store.write('dsa-stacks-quiz-v1', answers) ? 'Answers saved in this browser.' : 'Answers work for this visit. Browser storage is unavailable.';
    });
    document.getElementById('stacks-reset-quiz').addEventListener('click', () => {
      answers = quiz.map(() => null); store.write('dsa-stacks-quiz-v1', answers); render();
      document.getElementById('stacks-quiz-saved').textContent = 'Fresh start. Explain your choice before selecting it.';
    });
    render();
    if (answers.some(answer => answer !== null)) document.getElementById('stacks-quiz-saved').textContent = 'Restored your saved answers. Try the quiz again for a fresh attempt.';
  }
  function boot(){
    const form=document.getElementById('stack-form'),mode=document.getElementById('stack-mode'),values=document.getElementById('stack-values'),commands=document.getElementById('stack-commands'),text=document.getElementById('stack-text'),tokens=document.getElementById('stack-tokens'),error=document.getElementById('stack-error');
    class StackPlayer extends window.DSAAnimator {
      render(){super.render();const active=this.codeNode.querySelector('.current'),panel=this.codeNode.closest('.animation-code');if(active&&panel){const row=active.getBoundingClientRect(),box=panel.getBoundingClientRect();if(row.top<box.top+30||row.bottom>box.bottom-8)panel.scrollTop+=row.top-box.top-40;}}
    }
    const player=new StackPlayer(document.getElementById('stack-player')),inputs=[values,commands,text,tokens];
    function fields(){const commandMode=['list','linked'].includes(mode.value);[['stack-value-field',commandMode],['stack-command-field',commandMode],['stack-text-field',mode.value==='brackets'],['stack-token-field',mode.value==='rpn']].forEach(([id,show])=>{const holder=document.getElementById(id);holder.hidden=!show;holder.querySelectorAll('input,textarea').forEach(n=>n.disabled=!show);});document.getElementById('stack-full-code').textContent=codes[mode.value].join('\n');}
    function clear(){player.load([],codes[mode.value]);error.textContent='';inputs.forEach(n=>n.removeAttribute('aria-invalid'));}
    function build(event){event?.preventDefault();clear();let source=values;try{let steps;if(['list','linked'].includes(mode.value)){const initial=parseValues(values.value);source=commands;steps=recordCommands(mode.value,initial,parseCommands(commands.value));}else if(mode.value==='brackets'){source=text;steps=recordBrackets(text.value);}else{source=tokens;steps=recordRPN(parseTokens(tokens.value));}player.load(steps,codes[mode.value]);}catch(failure){error.textContent=failure.message;source.setAttribute('aria-invalid','true');}}
    form.addEventListener('submit',build);inputs.forEach(n=>n.addEventListener('input',clear));mode.addEventListener('change',()=>{fields();clear();});
    document.getElementById('stack-underflow-example').addEventListener('click',()=>{mode.value='list';values.value='[]';commands.value='pop; peek; push 0; peek; size; empty; pop; empty';fields();build();});
    document.getElementById('stack-rpn-example').addEventListener('click',()=>{mode.value='rpn';tokens.value='7 -3 /';fields();build();});
    fields();build();renderSolutions();setupQuiz();
  }
  window.StackLesson={codes,parseValues,parseCommands,validateCommands,parseBrackets,parseTokens,recordCommands,recordBrackets,recordRPN,solutions,practice,quiz};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
