/* Shared player. A lesson records immutable snapshots; this player visits them. */
(() => {
  'use strict';
  class StepPlayer {
    constructor(root, { steps = [], code = [] } = {}) {
      this.root = root;
      this.steps = [];
      this.index = 0;
      this.timer = null;
      this.playing = false;
      this.speed = 1;
      this.stage = root.querySelector('[data-stage]');
      this.caption = root.querySelector('[data-caption]');
      this.variables = root.querySelector('[data-variables]');
      this.counter = root.querySelector('[data-counter]');
      this.codeNode = root.querySelector('[data-code]');
      this.metricsNode = root.querySelector('[data-metrics]');
      this.buttons = {};
      root.querySelectorAll('[data-action]').forEach(button => {
        const action = button.dataset.action;
        this.buttons[action] = button;
        button.addEventListener('click', () => {
          if (action === 'play') this.play();
          if (action === 'pause') this.pause();
          if (action === 'next') this.seek(this.index + 1);
          if (action === 'back') this.seek(this.index - 1);
          if (action === 'reset') this.seek(0);
        });
      });
      const speed = root.querySelector('[data-speed]');
      const speedLabel = root.querySelector('[data-speed-label]');
      speed.addEventListener('input', () => {
        this.speed = Number(speed.value);
        speedLabel.textContent = `${this.speed}×`;
        if (this.playing) { clearTimeout(this.timer); this.schedule(); }
      });
      this.onVisibility = () => { if (document.hidden) this.pause(); };
      document.addEventListener('visibilitychange', this.onVisibility);
      this.load(steps, code);
    }

    load(steps, code) {
      this.pause();
      this.steps = steps;
      this.index = 0;
      this.codeNode.replaceChildren();
      code.forEach((line, index) => {
        const row = document.createElement('div');
        row.className = 'code-line';
        row.dataset.line = index + 1;
        const number = document.createElement('span');
        number.className = 'line-number'; number.textContent = index + 1;
        number.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span'); text.textContent = line;
        row.append(number, text); this.codeNode.append(row);
      });
      this.render();
    }

    pause() {
      clearTimeout(this.timer); this.timer = null; this.playing = false;
      this.updateButtons();
      if (this.counter && this.steps?.length) this.updateCounter();
    }

    play() {
      if (!this.steps.length || this.playing) return;
      if (this.index === this.steps.length - 1) this.index = 0;
      this.playing = true;
      this.render(); this.schedule();
    }

    schedule() {
      this.timer = setTimeout(() => {
        if (!this.playing) return;
        if (this.index < this.steps.length - 1) {
          this.index++; this.render();
        }
        if (this.index === this.steps.length - 1) this.pause();
        else this.schedule();
      }, 1100 / this.speed);
    }

    seek(index) {
      this.pause();
      this.index = Math.min(Math.max(index, 0), Math.max(this.steps.length - 1, 0));
      this.render();
    }

    updateButtons() {
      if (!this.buttons) return;
      const empty = !this.steps?.length;
      if (this.buttons.play) this.buttons.play.disabled = empty || this.playing;
      if (this.buttons.pause) this.buttons.pause.disabled = !this.playing;
      if (this.buttons.back) this.buttons.back.disabled = empty || this.index === 0;
      if (this.buttons.next) this.buttons.next.disabled = empty || this.index >= this.steps.length - 1;
      if (this.buttons.reset) this.buttons.reset.disabled = empty || (this.index === 0 && !this.playing);
    }

    updateCounter() {
      this.counter.textContent = `Step ${this.index + 1} of ${this.steps.length} · ${this.playing ? 'Playing' : this.index === this.steps.length - 1 ? 'Finished' : 'Paused'}`;
    }

    render() {
      const step = this.steps[this.index];
      this.stage.replaceChildren();
      if (this.metricsNode) this.metricsNode.replaceChildren();
      if (!step) {
        this.caption.textContent = this.root.dataset.emptyCaption || 'Enter an array and build a run to begin.';
        this.variables.textContent = '';
        this.counter.textContent = 'No run loaded';
        this.updateButtons(); return;
      }
      if (!step.array.length) {
        const empty = document.createElement('div');
        empty.className = 'empty-array'; empty.textContent = '[ ] — an empty array. No boxes yet.';
        this.stage.append(empty);
      }
      step.array.forEach((value, index) => {
        const cell = document.createElement('div'); cell.className = 'array-cell';
        let state = '';
        if (step.done?.includes(index)) state = 'done';
        if (step.checking?.includes(index)) state = 'checking';
        if (step.changing?.includes(index)) state = 'changing';
        if (state) cell.classList.add(state);
        const label = document.createElement('small'); label.textContent = `index ${index}`;
        const item = document.createElement('b'); item.textContent = value === null ? '·' : String(value);
        const stateLabel = document.createElement('small'); stateLabel.className = 'cell-state';
        stateLabel.textContent = state;
        cell.append(label, item, stateLabel); this.stage.append(cell);
      });
      this.caption.textContent = step.caption;
      this.variables.textContent = step.variables || '';
      if (this.metricsNode && step.metrics) {
        Object.entries(step.metrics).forEach(([label, value]) => {
          const metric = document.createElement('div'); metric.className = 'work-metric';
          const name = document.createElement('small'); name.textContent = label;
          const item = document.createElement('strong'); item.textContent = String(value);
          metric.append(name, item); this.metricsNode.append(metric);
        });
      }
      this.updateCounter();
      this.codeNode.querySelectorAll('[data-line]').forEach(row => {
        const active = Number(row.dataset.line) === step.line;
        row.classList.toggle('current', active);
        if (active) row.setAttribute('aria-current', 'step');
        else row.removeAttribute('aria-current');
      });
      this.updateButtons();
    }

    destroy() { this.pause(); document.removeEventListener('visibilitychange', this.onVisibility); }
  }
  window.DSAAnimator = StepPlayer;
})();
