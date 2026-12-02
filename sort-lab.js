/* Shared recording state for the five comparison-sort labs. No runtime dependencies. */
(() => {
  'use strict';
  function create(mode, values, codes) {
    const K = window.DSALesson;
    if (!Object.hasOwn(codes, mode)) throw new Error('Choose a sorting mode.');
    K.validateNumbers(values);
    const state = {nums: [...values], ids: values.map((_, i) => i), buffer: [], bufferIds: [],
      comparisons: 0, writes: 0, bufferWrites: 0, swaps: 0, phases: 0, depth: 0, peakDepth: 0,
      held: null, context: '', steps: []};
    state.swap = (i, j) => {
      [state.nums[i], state.nums[j]] = [state.nums[j], state.nums[i]];
      [state.ids[i], state.ids[j]] = [state.ids[j], state.ids[i]];
      state.swaps++; state.writes += 2;
    };
    state.enter = () => { state.depth++; state.peakDepth = Math.max(state.peakDepth, state.depth); };
    state.leave = () => { state.depth--; };
    state.emit = (text, caption, options = {}) => {
      const {checking = [], changing = [], done = [], bufferChecking = [], bufferChanging = [], finished = false} = options;
      const matches = codes[mode].map((line, i) => line.trim() === text ? i + 1 : 0).filter(Boolean);
      if (matches.length !== 1) throw new Error(`Python line must be unique: ${text}`);
      const lanes = [{label: 'Working copy · start # labels track original identities', values: [...state.nums],
        labels: state.ids.map((id, i) => `index ${i} · start #${id}`), checking: [...checking], changing: [...changing],
        done: finished ? state.nums.map((_, i) => i) : [...done], emptyMessage: '[] · no values to order'}];
      if (state.buffer.length) lanes.push({label: 'Scratch buffer · only the named merge range is active', values: [...state.buffer],
        labels: state.bufferIds.map((id, i) => `slot ${i}${id === null ? '' : ' · start #' + id}`),
        checking: [...bufferChecking], changing: [...bufferChanging], emptyMessage: 'No scratch slots'});
      if (state.held !== null) lanes.push({label: 'Held key · shifts may temporarily duplicate values in the working list',
        values: [state.held.value], labels: [`start #${state.held.id}`], checking: [0]});
      lanes.push({label: 'Caller input · unchanged', values: [...values], emptyMessage: '[]'});
      state.steps.push({array: [...state.nums], values: [...state.nums], ids: [...state.ids], line: matches[0], caption,
        variables: `${state.context} · active recursive frames=${state.depth}`, comparisons: state.comparisons,
        writes: state.writes, bufferWrites: state.bufferWrites, swaps: state.swaps, phases: state.phases,
        depth: state.depth, peakDepth: state.peakDepth, finished, result: finished ? [...state.nums] : undefined,
        lanes, metrics: {'Value comparisons': state.comparisons, 'Working-list writes': state.writes,
          'Scratch writes': state.bufferWrites, 'Exchanges (including self-swaps)': state.swaps,
          'Work phases started': state.phases, 'Peak recursive frames': state.peakDepth}});
    };
    return state;
  }
  window.SortLab = {create};
})();
