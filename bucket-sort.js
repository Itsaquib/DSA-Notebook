(() => {
  'use strict';const K=window.DSALesson;
  const distribute=`    if bucket_count < 1:
        raise ValueError("bucket_count must be positive")
    nums = list(values)
    if not nums:
        return []
    low, span = min(nums), max(nums) - min(nums) + 1
    buckets = [[] for _ in range(bucket_count)]
    for value in nums:
        index = ((value - low) * bucket_count) // span
        buckets[index].append(value)`;
  const finish=`    answer = []
    for bucket in buckets:
        answer.extend(bucket)
    return answer`;
  const codes={insertion:(`def bucket_sort(values, bucket_count=4):
${distribute}
    for bucket in buckets:
        for index in range(1, len(bucket)):
            key, position = bucket[index], index
            while position > 0:
                if bucket[position - 1] <= key:
                    break
                bucket[position] = bucket[position - 1]
                position -= 1
            bucket[position] = key
${finish}`).split('\n'),selection:(`def bucket_sort(values, bucket_count=4):
${distribute}
    for bucket in buckets:
        for start in range(len(bucket) - 1):
            best = start
            for scan in range(start + 1, len(bucket)):
                if bucket[scan] < bucket[best]:
                    best = scan
            if best != start:
                bucket[start], bucket[best] = bucket[best], bucket[start]
${finish}`).split('\n')};
  function record(mode,values,bucketCount=4){
    if(!Object.hasOwn(codes,mode))throw new Error('Choose a bucket sorting mode.');K.validateNumbers(values);
    if(!Number.isInteger(bucketCount)||bucketCount<1||bucketCount>8){const error=new Error('Use 1..8 buckets in this lab.');error.field='buckets';throw error;}
    const steps=[],buckets=[],bucketIds=[],answer=[],ids=[];let distributed=0,comparisons=0,concatenated=0,sortedBuckets=0,swaps=0,held=null,context='';
    const low=values.length?Math.min(...values):0,span=values.length?Math.max(...values)-low+1:0;
    function emit(text,caption,{checking=[],active=-1,localChecking=[],localChanging=[],outputChanging=[],finished=false}={}){
      const lanes=[{label:'Input records · unchanged',values,labels:values.map((_,i)=>`start #${i}`),checking},
        {label:'Concatenated output · earlier buckets contain smaller values',values:answer,labels:ids.map(id=>`start #${id}`),changing:outputChanging,done:finished?answer.map((_,i)=>i):[],emptyMessage:'[] · concatenate after sorting the buckets'}];
      buckets.forEach((bucket,i)=>lanes.push({label:`Bucket ${i} · index=floor((value−${low})×${bucketCount}/${span})${i<sortedBuckets?' · locally sorted':''}`,values:bucket,labels:bucketIds[i].map(id=>`start #${id}`),checking:i===active?localChecking:[],changing:i===active?localChanging:[],emptyMessage:'Empty bucket'}));
      if(held)lanes.push({label:'Held key · physical shifts temporarily duplicate bucket values',values:[held.value],labels:[`start #${held.id}`],checking:[0]});
      K.capture(steps,codes[mode],text,{array:answer,result:finished?answer:undefined,ids,buckets,bucketIds,bucketCount,low,span,distributed,comparisons,concatenated,sortedBuckets,swaps,held,finished,caption,variables:`B=${bucketCount}, low=${low}, span=${span}; ${context}`,lanes,
        metrics:{'Distributed items':distributed,'Within-bucket comparisons':comparisons,'Bucket exchanges':swaps,'Buckets sorted':sortedBuckets,'Concatenated items':concatenated}});
    }
    emit('nums = list(values)','Preserve the input; ordered buckets will separate value ranges.');
    if(!values.length){emit('return []','Empty input needs no allocated bucket lists.',{finished:true});return steps;}
    for(let i=0;i<bucketCount;i++){buckets.push([]);bucketIds.push([]);}emit('buckets = [[] for _ in range(bucket_count)]','Allocate separate bucket lists; empty buckets still have allocation cost.');
    for(let i=0;i<values.length;i++){const index=Math.floor((values[i]-low)*bucketCount/span);buckets[index].push(values[i]);bucketIds[index].push(i);distributed++;context=`input index=${i}, destination bucket=${index}`;emit('buckets[index].append(value)','Distribute in input order using a monotone range-to-bucket rule.',{checking:[i],active:index,localChanging:[buckets[index].length-1]});}
    for(let b=0;b<bucketCount;b++){
      const a=buckets[b],identities=bucketIds[b];context=`sorting bucket=${b}`;
      if(mode==='insertion'){
        for(let index=1;index<a.length;index++){held={value:a[index],id:identities[index]};let position=index;emit('key, position = bucket[index], index','Hold a key while restoring this bucket’s sorted prefix.',{active:b,localChecking:[index]});
          while(position>0){comparisons++;context=`bucket=${b}, index=${index}, position=${position}`;emit('if bucket[position - 1] <= key:','Stop before crossing equal records; this local sort is stable.',{active:b,localChecking:[position-1]});if(a[position-1]<=held.value)break;a[position]=a[position-1];identities[position]=identities[position-1];emit('bucket[position] = bucket[position - 1]','Shift a larger predecessor right within its own bucket.',{active:b,localChanging:[position]});position--;}
          a[position]=held.value;identities[position]=held.id;context=`bucket=${b}, insertion position=${position}`;held=null;emit('bucket[position] = key','Insert the held key after existing equals.',{active:b,localChanging:[position]});
        }
      }else{
        for(let start=0;start<a.length-1;start++){let best=start;for(let scan=start+1;scan<a.length;scan++){comparisons++;context=`bucket=${b}, start=${start}, best=${best}, scan=${scan}`;emit('if bucket[scan] < bucket[best]:','Find the next local minimum; long exchanges may cross equal identities.',{active:b,localChecking:[scan,best]});if(a[scan]<a[best])best=scan;}
          if(best!==start){[a[start],a[best]]=[a[best],a[start]];[identities[start],identities[best]]=[identities[best],identities[start]];swaps++;context=`bucket=${b}, start=${start}, best=${best}`;emit('bucket[start], bucket[best] = bucket[best], bucket[start]','Exchange the local minimum into place; this mode is not stable.',{active:b,localChanging:[start,best]});}}
      }
      sortedBuckets++;
    }
    for(let b=0;b<bucketCount;b++){const start=answer.length;answer.push(...buckets[b]);ids.push(...bucketIds[b]);concatenated+=buckets[b].length;context=`concatenate bucket=${b}`;emit('answer.extend(bucket)','Concatenate a locally sorted bucket; every earlier bucket’s values are smaller.',{outputChanging:Array.from({length:buckets[b].length},(_,i)=>start+i)});}
    context='Every bucket concatenated';emit('return answer','Return numeric order. Global stability also depends on the chosen local sort.',{finished:true});return steps;
  }
  // LESSON_DATA
  const solutions=[
  {
    "fn": "contains_duplicate",
    "title": "Contains Duplicate",
    "difficulty": "Easy",
    "slug": "contains-duplicate",
    "problem": "Return whether an integer array contains any repeated value. Preserve input.",
    "brute": "Compare each value with every later value, stopping on the first equal pair.",
    "bruteCode": "def contains_duplicate(values):\n    # Direct equality pairs require no auxiliary collection.\n    return any(values[i] == values[j]\n               for i in range(len(values)) for j in range(i + 1, len(values)))",
    "bruteCost": "O(n²) worst-case time, O(1) auxiliary generator state and Boolean output.",
    "optimal": "Track seen values in a hash set; a repeated membership hit proves a duplicate. Hash buckets organize lookup and are different from this lesson’s ordered range buckets.",
    "optimalCode": "def contains_duplicate(values):\n    # A hash membership structure solves existence without numeric sorting.\n    seen = set()\n    for value in values:\n        if value in seen:\n            return True\n        seen.add(value)\n    return False",
    "optimalCost": "Expected O(n) time and O(u) auxiliary set for u distinct keys under suitable hashing; O(n²) worst-case total lookup work is possible.",
    "hints": [
      "Does the output require sorted order, or only an existence answer?",
      "Do not confuse hash collision buckets with ordered numeric range buckets."
    ],
    "trace": [
      [
        "[1,2,3,1]",
        "Insert 1,2,3 into seen",
        "Next 1 already exists"
      ],
      [
        "Return immediately",
        "An equal pair is established",
        "True"
      ]
    ],
    "edges": "Empty, singleton, negatives, all distinct, first/last duplicates.",
    "follow": "Sorting a copy then scanning neighbors trades expected hashing bounds for O(n log n) worst-case comparisons."
  },
  {
    "fn": "frequency_sort",
    "title": "Sort Array by Increasing Frequency",
    "difficulty": "Easy",
    "slug": "sort-array-by-increasing-frequency",
    "problem": "Return values sorted by increasing frequency, breaking ties by decreasing numeric value. Preserve input.",
    "brute": "Use a comparison sort whose key repeatedly counts each value in the original array.",
    "bruteCode": "def frequency_sort(values):\n    # Sorting caches each key, but n full frequency scans are still quadratic.\n    return sorted(values, key=lambda value: (values.count(value), -value))",
    "bruteCost": "O(n² + n log(n+1)) time, O(n) auxiliary sorting/key storage plus O(n) returned values.",
    "optimal": "Count once, order only distinct keys by (frequency,-value), then repeat each key its counted number of times.",
    "optimalCode": "from collections import Counter\n\ndef frequency_sort(values):\n    # Sorting u distinct categories avoids recomputing the same frequency.\n    counts = Counter(values)\n    answer = []\n    for value in sorted(counts, key=lambda value: (counts[value], -value)):\n        answer.extend([value] * counts[value])\n    return answer",
    "optimalCost": "Expected O(n + u log(u+1)) time, O(u) counts/sorting plus O(n) returned output and temporary output-sized repeated lists. Hash-operation assumptions apply.",
    "hints": [
      "Is the key the value or its frequency?",
      "When frequencies tie, larger values come first."
    ],
    "trace": [
      [
        "[1,1,2,2,2,3]",
        "Counts 3:1, 1:2, 2:3",
        "Order distinct keys 3,1,2"
      ],
      [
        "Repeat by counts",
        "Emit frequency categories",
        "[3,1,1,2,2,2]"
      ]
    ],
    "edges": "Empty, all equal, negative keys, equal-frequency ties; output contains all original occurrences.",
    "follow": "Frequency buckets can avoid sorting count magnitudes, but tie values within a bucket still need numeric ordering."
  },
  {
    "fn": "top_frequent",
    "title": "Top K Frequent Elements",
    "difficulty": "Medium",
    "slug": "top-k-frequent-elements",
    "problem": "Return k distinct values with greatest frequency, for 1<=k<=number of distinct values. This helper breaks frequency ties by first appearance and returns descending frequency order; preserve input.",
    "brute": "Build frequencies, then sort all distinct values by descending count. Python stable sorting preserves the dictionary first-appearance order on ties.",
    "bruteCode": "from collections import Counter\n\ndef top_frequent(values, k):\n    # Sort all u candidates even though only k need to survive.\n    counts = Counter(values)\n    if not 1 <= k <= len(counts):\n        raise ValueError(\"k out of range\")\n    return sorted(counts, key=lambda value: -counts[value])[:k]",
    "bruteCost": "Expected O(n + u log u) time, O(u) auxiliary counts/sorting plus O(k) output, assuming expected hash operations.",
    "optimal": "A frequency is in 1..n, so place values into frequency buckets in first-appearance order, then read buckets from high count to low count.",
    "optimalCode": "from collections import Counter\n\ndef top_frequent(values, k):\n    # Frequency buckets are a bounded counting structure, not hash collision buckets.\n    counts = Counter(values)\n    if not 1 <= k <= len(counts):\n        raise ValueError(\"k out of range\")\n    buckets = [[] for _ in range(len(values) + 1)]\n    for value, count in counts.items():\n        buckets[count].append(value)\n    answer = []\n    for count in range(len(values), 0, -1):\n        for value in buckets[count]:\n            answer.append(value)\n            if len(answer) == k:\n                return answer",
    "optimalCost": "Expected O(n+u) time, O(n+u) auxiliary buckets/counts plus O(k) output. Quickselect over frequency pairs is another expected-linear option with appropriate randomized pivots.",
    "hints": [
      "The frequency domain is bounded by the original length.",
      "What tie policy makes every valid result deterministic for teaching?"
    ],
    "trace": [
      [
        "[1,1,1,2,2,3], k=2",
        "Counts 1:3, 2:2, 3:1",
        "Visit buckets 3 then 2"
      ],
      [
        "Take only two candidates",
        "No need to order every value by comparison",
        "[1,2]"
      ]
    ],
    "edges": "k=1/u, all counts tied, negative values, invalid k. Tie order is the helper contract, stronger than the official any-order output.",
    "follow": "A size-k heap uses O(u+k) auxiliary storage when an O(n) bucket array is undesirable."
  },
  {
    "fn": "top_words",
    "title": "Top K Frequent Words",
    "difficulty": "Medium",
    "slug": "top-k-frequent-words",
    "problem": "Return k distinct words by decreasing frequency, breaking ties lexicographically, with 1<=k<=number of distinct words. Preserve input.",
    "brute": "For every distinct word, scan all words to find its count, then sort candidates by frequency and lexical order.",
    "bruteCode": "def top_words(words, k):\n    # Full rescans build the correct ranking but repeat equality work.\n    counts = {word: words.count(word) for word in set(words)}\n    return sorted(counts, key=lambda word: (-counts[word], word))[:k]",
    "bruteCost": "Expected O(nuL + uL log(u+1)) time for n words, u distinct words and maximum word length L, assuming suitable hash distribution. O(u) auxiliary references/counts plus O(k) output.",
    "optimal": "Count once and place distinct words into frequency buckets. Sort each tied-frequency bucket lexicographically, visit frequencies high to low, and stop after k words.",
    "optimalCode": "from collections import Counter\n\ndef top_words(words, k):\n    # Bucket order handles frequency; local sorting supplies the lexical tie rule.\n    counts = Counter(words)\n    buckets = [[] for _ in range(len(words) + 1)]\n    for word, count in counts.items():\n        buckets[count].append(word)\n    answer = []\n    for count in range(len(words), 0, -1):\n        for word in sorted(buckets[count]):\n            answer.append(word)\n            if len(answer) == k:\n                return answer",
    "optimalCost": "Expected O(nL + n + uL log(u+1)) worst-case upper-bound time, O(n+u) auxiliary bucket/count references plus O(k) output; existing word characters are not copied.",
    "hints": [
      "Equal frequencies do not allow arbitrary word order.",
      "A bucket can remove one comparison key while leaving another tie key to sort."
    ],
    "trace": [
      [
        "[i,love,leetcode,i,love,coding], k=2",
        "i and love both occur twice",
        "Lexical order i before love"
      ],
      [
        "Take highest-frequency bucket",
        "Stop after two words",
        "[i,love]"
      ]
    ],
    "edges": "One distinct word, tied counts, k=u, repeated words, different word lengths. Valid nonempty words and valid k are preconditions.",
    "follow": "For small k, a heap can retain only the strongest candidates; define reversed tie priority carefully."
  },
  {
    "fn": "nearby_almost",
    "title": "Contains Duplicate III",
    "difficulty": "Hard",
    "slug": "contains-duplicate-iii",
    "problem": "Return whether distinct indices i,j satisfy abs(i-j)<=index_diff and abs(values[i]-values[j])<=value_diff. Preserve input; nonpositive index_diff or negative value_diff returns False.",
    "brute": "Compare each value with earlier values within the allowed index window.",
    "bruteCode": "def nearby_almost(values, index_diff, value_diff):\n    # Restrict comparisons by index before checking the value distance.\n    if index_diff <= 0 or value_diff < 0:\n        return False\n    for i, value in enumerate(values):\n        for j in range(max(0, i - index_diff), i):\n            if abs(value - values[j]) <= value_diff:\n                return True\n    return False",
    "bruteCost": "O(n min(n,index_diff)) time, O(1) auxiliary state and Boolean output.",
    "optimal": "Use integer buckets of width value_diff+1 over the recent window. Same-bucket values are close enough; adjacent buckets need an explicit distance check, and farther buckets cannot qualify. Remove an expired value only after checking the current arrival against the full allowed window.",
    "optimalCode": "def nearby_almost(values, index_diff, value_diff):\n    # Python // floors negative values, keeping bucket-width reasoning valid.\n    if index_diff <= 0 or value_diff < 0:\n        return False\n    width, buckets = value_diff + 1, {}\n    for i, value in enumerate(values):\n        key = value // width\n        if key in buckets:\n            return True\n        if key - 1 in buckets and value - buckets[key - 1] <= value_diff:\n            return True\n        if key + 1 in buckets and buckets[key + 1] - value <= value_diff:\n            return True\n        buckets[key] = value\n        if i >= index_diff:\n            del buckets[values[i - index_diff] // width]\n    return False",
    "optimalCost": "Expected O(n) time and O(min(n,index_diff)+1) peak auxiliary dictionary entries under suitable hashing; Boolean output. Worst-case hash work can be quadratic.",
    "hints": [
      "Width t+1 makes every same-bucket integer pair differ by at most t.",
      "Adjacent buckets can contain far-apart endpoints; still check actual distance."
    ],
    "trace": [
      [
        "[1,2,3,1], index_diff=3, value_diff=0",
        "Width 1; window still includes index 0 when index 3 arrives",
        "Same bucket for the two 1s"
      ],
      [
        "Check before expiring",
        "Index distance is exactly the allowed boundary",
        "True"
      ]
    ],
    "edges": "Negative values, value_diff=0, index boundary equality, repeated values just outside the window, invalid tolerances.",
    "follow": "These are lookup buckets over a sliding window, not a full sorting routine; ordered maps provide a different complexity tradeoff."
  }
];
  const practice=[
  [
    "Contains Duplicate",
    "Easy",
    "contains-duplicate",
    "Lookup needs existence, not full order"
  ],
  [
    "Sort Array by Increasing Frequency",
    "Easy",
    "sort-array-by-increasing-frequency",
    "Frequency groups still have tie rules"
  ],
  [
    "Contains Duplicate II",
    "Easy",
    "contains-duplicate-ii",
    "Expire keys by index window"
  ],
  [
    "Top K Frequent Elements",
    "Medium",
    "top-k-frequent-elements",
    "Frequency bucket priorities"
  ],
  [
    "Top K Frequent Words",
    "Medium",
    "top-k-frequent-words",
    "Lexical ties inside frequency groups"
  ],
  [
    "Sort Characters By Frequency",
    "Medium",
    "sort-characters-by-frequency",
    "Group characters by occurrence count"
  ],
  [
    "Sort an Array",
    "Medium",
    "sort-an-array",
    "Distribution assumptions affect local work"
  ],
  [
    "K Closest Points to Origin",
    "Medium",
    "k-closest-points-to-origin",
    "Distance grouping or rank selection"
  ],
  [
    "Contains Duplicate III",
    "Hard",
    "contains-duplicate-iii",
    "Width-t+1 lookup buckets and nearby ranges"
  ],
  [
    "Find Median from Data Stream",
    "Hard",
    "find-median-from-data-stream",
    "Maintained rank boundaries need another structure"
  ]
];
  const quiz=[
  {
    "question": "What makes concatenating bucket order numerically correct?",
    "options": [
      "Arbitrary hash order",
      "A monotone range mapping and locally sorted buckets",
      "Only the number of buckets"
    ],
    "correct": 1,
    "why": "Earlier buckets must contain smaller keys, and each bucket still needs its own order."
  },
  {
    "question": "Does uniform distribution with a fixed B=4 guarantee linear asymptotic work?",
    "options": [
      "Yes for every n",
      "Yes when values repeat",
      "No; the n²/B term can still grow quadratically"
    ],
    "correct": 2,
    "why": "Expected local quadratic work depends on bucket count as well as distribution."
  },
  {
    "question": "When is this pipeline stable?",
    "options": [
      "Arrival-order distribution plus a stable local sort",
      "Any distribution method",
      "Only when B=1"
    ],
    "correct": 0,
    "why": "Equal keys share a bucket and must keep their internal relative order."
  },
  {
    "question": "What happens under severe concentration in one bucket?",
    "options": [
      "Sorting needs no comparisons",
      "Local sorting can cost O(n²)",
      "The table automatically doubles"
    ],
    "correct": 1,
    "why": "This implementation does not rebalance bucket boundaries."
  },
  {
    "question": "Are hash collision buckets automatically ordered numeric ranges?",
    "options": [
      "No",
      "Yes",
      "Only if keys are negative"
    ],
    "correct": 0,
    "why": "A hash grouping index need not preserve numerical order."
  }
];
  const modes={
  "insertion": {
    "label": "Range buckets · stable insertion inside",
    "fields": [
      "nums",
      "buckets"
    ]
  },
  "selection": {
    "label": "Range buckets · ordinary selection inside",
    "fields": [
      "nums",
      "buckets"
    ]
  }
};
  const samples=[
  {
    "label": "Spread across ranges",
    "mode": "insertion",
    "values": {
      "nums": "8,1,6,2,7",
      "buckets": "3"
    }
  },
  {
    "label": "Stable one-bucket sort",
    "mode": "insertion",
    "values": {
      "nums": "2,2,1",
      "buckets": "1"
    }
  },
  {
    "label": "Unstable one-bucket sort",
    "mode": "selection",
    "values": {
      "nums": "2,2,1",
      "buckets": "1"
    }
  }
];
  window.BucketSortLesson={codes,parseNumbers:K.numbers,record,solutions,practice,quiz,modes,samples};
  function boot(){K.mount({id:"bucket-sort",codes,modes,samples,solutions,practice,quiz,build(mode,values,read){return record(mode,read("nums",K.numbers),read("buckets",text=>K.integer(text,1,8)));}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
