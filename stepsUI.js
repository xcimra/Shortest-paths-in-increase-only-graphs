export class StepsUI {
  static labels = [];
  static squareLabelSnapshots = [];
  static squareData = [
    { title: '', label: 'Square A', color: '#ff6b6b' },
    { title: '', label: 'Square B', color: '#ffd166' },
    { title: '', label: 'Square C', color: '#7bd389' },
    { title: '', label: 'Cesta s predĺžením', color: 'blue' },
  ];
  static squarePhaseStates = {
    cleanup: [],
    'fixup-1': [],
    'fixup-2': [],
    'fixup-3': [],
  };

  static normalizeSquarePhase(phase = 'cleanup') {
    if (phase == null || phase === '') return 'cleanup';

    const value = String(phase).trim().toLowerCase();
    if (value === 'cleanup') return 'cleanup';
    if (value.startsWith('fixup')) {
      const match = value.match(/fixup[-_ ]?(\d+)/);
      if (match) return `fixup-${match[1]}`;
    }

    return null;
  }

  static assignPlaybackStepSquareLabel(
    stepValue,
    phase,
    labelC,
    colorC,
    hiddenA = false,
    hiddenB = false,
    hiddenC = false,
    hiddenD = true,
    labelD = null
  ) {
    const index = Number(stepValue);
    const resolvedPhase = StepsUI.normalizeSquarePhase(phase) ?? 'cleanup';

    if (!Number.isInteger(index) || index < 0) return StepsUI.squarePhaseStates;
    if (!StepsUI.squarePhaseStates[resolvedPhase]) {
      StepsUI.squarePhaseStates[resolvedPhase] = [];
    }

    const state = [
      { label: 'Najkratšie cesty', color: '#999', hidden: !!hiddenA },
      { label: 'Lokálne najkratšie cesty', color: '#FF851B', hidden: !!hiddenB },
      {
        label: typeof labelC === 'string' ? labelC : '',
        color: typeof colorC === 'string' ? colorC : '#999',
        hidden: !!hiddenC,
      },
      {
        label: labelD === null ? 'Cesta s predĺžením' : labelD,
        color: 'blue',
        hidden: !!hiddenD,
      },
    ];

    StepsUI.squarePhaseStates[resolvedPhase][index] = state;
    state.forEach((squareState, squareIndex) => {
      StepsUI.changeSquareAppearance(
        squareIndex,
        squareState.label,
        squareState.color,
        squareState.hidden
      );
    });
    StepsUI.saveSquareLabelState(index, state, resolvedPhase);
    return state;
  }

  static changeSquareAppearance(index, label, color, hidden = false) {
    const squareIndex = Number(index);
    const square = StepsUI.squareData[squareIndex];
    if (!square) return;

    if (typeof label !== 'undefined') square.label = String(label);
    if (typeof color !== 'undefined') square.color = String(color);

    const row = document.querySelector(`[data-square-index="${squareIndex}"]`);
    if (!row) return;

    const preview = row.querySelector('.square-preview');
    const labelNode = row.querySelector('.square-label');

    if (preview) preview.style.backgroundColor = square.color;
    if (labelNode) labelNode.textContent = square.label;
    row.style.display = hidden ? 'none' : 'flex';
  }

  static saveSquareLabelState(stepNumber, stateOverride = null, phase = null) {
    const index = Number(stepNumber);
    if (!Number.isInteger(index) || index < 0) return StepsUI.squareLabelSnapshots;

    const snapshot = Array.isArray(stateOverride)
      ? stateOverride.slice(0, StepsUI.squareData.length)
      : StepsUI.squareData.map((square) => ({
          label: square.label,
          color: square.color,
          hidden:
            document.querySelector(`[data-square-index="${StepsUI.squareData.indexOf(square)}"]`)
              ?.style.display === 'none',
        }));

    const resolvedPhase = StepsUI.normalizeSquarePhase(phase) ?? 'cleanup';
    if (StepsUI.squarePhaseStates[resolvedPhase]) {
      StepsUI.squarePhaseStates[resolvedPhase][index] = snapshot;
    }

    StepsUI.squareLabelSnapshots[index] = snapshot;
    return StepsUI.squareLabelSnapshots;
  }

  static drawSquareLabelsFromPlayback(
    playbackLabels = [],
    stepNumber = 0,
    phase = 'cleanup',
    squarePhaseStates = StepsUI.squarePhaseStates
  ) {
    if (!Array.isArray(playbackLabels)) return [];

    const safeIndex = Number(stepNumber);
    if (!Number.isInteger(safeIndex) || safeIndex < 0) return playbackLabels;

    const resolvedPhase = StepsUI.normalizeSquarePhase(phase) ?? 'cleanup';
    const phaseState = Array.isArray(squarePhaseStates[resolvedPhase]?.[safeIndex])
      ? squarePhaseStates[resolvedPhase][safeIndex]
      : null;

    if (phaseState) {
      phaseState.forEach((squareState, idx) => {
        StepsUI.changeSquareAppearance(
          idx,
          squareState.label,
          squareState.color,
          squareState.hidden
        );
      });
      StepsUI.saveSquareLabelState(safeIndex, phaseState, resolvedPhase);
      return playbackLabels;
    }

    const labelsToApply = playbackLabels.slice(0, StepsUI.squareData.length);
    labelsToApply.forEach((label, idx) => {
      const currentColor = StepsUI.squareData[idx]?.color || '#999';
      if (typeof label === 'string' && label.trim()) {
        StepsUI.changeSquareAppearance(idx, label, currentColor);
      }
    });

    StepsUI.saveSquareLabelState(
      safeIndex,
      labelsToApply.map((label, idx) => ({
        label: typeof label === 'string' ? label : StepsUI.squareData[idx]?.label || '',
        color: StepsUI.squareData[idx]?.color || '#999',
        hidden: false,
      })),
      resolvedPhase
    );

    return playbackLabels;
  }

  static modifyPlaybackStepLabel(labels, stepNumber, newLabel) {
    if (!Array.isArray(labels)) return [];

    const index = Number(stepNumber);
    if (!Number.isInteger(index) || index < 0) return labels;

    labels[index] = newLabel;
    return labels;
  }

  static initSquarePanel() {
    const panel = document.getElementById('color-square-panel');
    if (!panel) return;

    panel.innerHTML = '';
    StepsUI.squareData.forEach((square, index) => {
      const row = document.createElement('div');
      row.className = 'square-item';
      row.dataset.squareIndex = String(index);

      const preview = document.createElement('div');
      preview.className = 'square-preview';
      preview.style.backgroundColor = square.color;

      const info = document.createElement('div');
      info.className = 'square-info';

      const title = document.createElement('div');
      title.className = 'square-title';
      title.textContent = square.title;

      const label = document.createElement('div');
      label.className = 'square-label';
      label.textContent = square.label;

      info.appendChild(title);
      info.appendChild(label);
      row.appendChild(preview);
      row.appendChild(info);
      panel.appendChild(row);
    });
  }

  static pathSignature(path) {
    if (!path) return '';

    let signature = `${path.start}-${path.end}`;
    let current = path;
    while (current.r != null) {
      current = current.r;
      signature += `-${current.start}-${current.end}`;
    }
    return signature;
  }

  static mapPathToSnapshot(snapshotGraph, path) {
    if (!path) return null;

    for (let i = 0; i < snapshotGraph.V; i++) {
      for (let j = 0; j < snapshotGraph.V; j++) {
        const queue = snapshotGraph.p_list[i][j];
        if (!queue || queue.isEmpty()) continue;

        const match = queue
          .toArray()
          .find(
            (candidate) =>
              candidate &&
              candidate.start === path.start &&
              candidate.end === path.end &&
              candidate.weight === path.weight &&
              StepsUI.pathSignature(candidate) === StepsUI.pathSignature(path)
          );

        if (match) return match;
      }
    }

    return path;
  }

  static saveGraphState(sourceGraph, paths = [], colors = new Map(), defaultGraph = null) {
    if (!sourceGraph) return null;

    const snapshotGraph = sourceGraph.clone();
    const savedState = {
      graph: snapshotGraph,
      paths: (Array.isArray(paths) ? paths : [])
        .map((path) => StepsUI.mapPathToSnapshot(snapshotGraph, path))
        .filter(Boolean),
      colors: colors instanceof Map ? new Map(colors) : new Map(Object.entries(colors || {})),
    };

    const targetGraphs = [sourceGraph];
    if (defaultGraph && defaultGraph !== sourceGraph && Array.isArray(defaultGraph.savedStates)) {
      targetGraphs.push(defaultGraph);
    }

    for (const targetGraph of targetGraphs) {
      if (Array.isArray(targetGraph.savedStates)) {
        targetGraph.savedStates.push(savedState);
      }
    }

    return savedState;
  }

  static renderSavedGraphState(savedState, renderEdges) {
    if (!savedState?.graph || typeof renderEdges !== 'function') return;
    renderEdges(savedState.graph, null, null, null, null, savedState.paths, savedState.colors);
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    StepsUI.initSquarePanel();
    window.changeSquareAppearance = StepsUI.changeSquareAppearance;
    window.assignPlaybackStepSquareLabel = StepsUI.assignPlaybackStepSquareLabel;
    window.modifyPlaybackStepLabel = StepsUI.modifyPlaybackStepLabel;
  });
}
