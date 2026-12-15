import { applyWeightUpdates, parsePath, parseWeightValue } from './utils.js';

export class GraphManager {
  constructor(dependencies) {
    this.dependencies = dependencies;
  }

  /**
   * Calculates and displays the distance between two graph vertices.
   * @param {*} x - one-based start vertex
   * @param {*} y - one-based end vertex
   * @returns {void}
   */
  getdistance(x, y) {
    const { getGraph, checkinput, showVertexResult } = this.dependencies;
    const graph = getGraph();

    if (!checkinput(x) || !checkinput(y)) {
      return;
    }

    x = parseInt(x) - 1;
    y = parseInt(y) - 1;
    if (x >= graph.V || y >= graph.V) {
      alert('vyplnte správne začiatočný a koncový vrchol');
      return;
    }

    const result = graph.distance(x, y);
    showVertexResult(
      `Vzdialenosť medzi vrcholmi ${x + 1} a ${y + 1} je ${result === Infinity ? 'nekonečno' : result}.`
    );
  }

  /**
   * Finds and displays a path between two graph vertices.
   * @param {*} x - one-based start vertex
   * @param {*} y - one-based end vertex
   * @returns {void}
   */
  getpath(x, y) {
    const { getGraph, checkinput, showVertexResult } = this.dependencies;
    const graph = getGraph();

    if (!checkinput(x) || !checkinput(y)) {
      return;
    }
    x = parseInt(x) - 1;
    y = parseInt(y) - 1;
    if (x >= graph.V || y >= graph.V) {
      alert('vyplnte správne začiatočný a koncový vrchol');
      return;
    }

    let result = graph.path(x, y);

    if (result == null) {
      showVertexResult(`Cesta medzi vrcholmi ${x + 1} a ${y + 1} neexistuje.`);
      return;
    }

    const pathstring = parsePath(result, String(result.start + 1)).replace(/,/g, ', ');
    showVertexResult(`Cesta medzi vrcholmi ${x + 1} a ${y + 1} vedie cez vrcholy ${pathstring}.`);
  }

  /**
   * Validates and applies an increase-only graph update.
   * @param {*} v - one-based vertex to update
   * @param {*} win - incoming or edge weight update input
   * @param {*} wout - outgoing or edge weight update input
   * @returns {boolean}
   */
  doupdate(v, win, wout) {
    const {
      getGraph,
      getCurrentMode,
      getNumVertices,
      checkinput,
      findWeightDecrease,
      restoreMainGraphPerspective,
      resetShortestQueues,
      addUpdateCards,
      updateCytoscapeEdges,
    } = this.dependencies;
    const graph = getGraph();
    const numVertices = getNumVertices();

    if (!checkinput(v)) {
      return false;
    }
    if (v - 1 >= graph.V) {
      alert('zle zadany vrchol');
      return false;
    }

    const v_start = parseInt(v) - 1;
    if (isNaN(v_start)) {
      alert('zadajte spravne meno vrcholu');
      return false;
    }
    let w;
    if (getCurrentMode() == 'hrana') {
      const resultIn = Array(numVertices).fill(Infinity);
      const resultOut = Array(numVertices).fill(Infinity);

      // load CURRENT graph values
      for (let i = 0; i < numVertices; i++) {
        let temp = [];
        while (!graph.p_list[v_start][i].isEmpty()) {
          let potential_path = graph.p_list[v_start][i].dequeue();
          temp.push(potential_path);
          if (
            potential_path.start == potential_path.end ||
            (potential_path.l.start === potential_path.l.end &&
              potential_path.r.start === potential_path.r.end)
          ) {
            resultIn[i] = potential_path.weight;
            break;
          }
        }

        for (const path of temp) {
          graph.p_list[v_start][i].enqueue(path);
        }
        temp = [];
        while (!graph.p_list[i][v_start].isEmpty()) {
          let potential_path = graph.p_list[i][v_start].dequeue();
          temp.push(potential_path);
          if (
            potential_path.start == potential_path.end ||
            (potential_path.l.start === potential_path.l.end &&
              potential_path.r.start === potential_path.r.end)
          ) {
            resultOut[i] = potential_path.weight;
            break;
          }
        }

        for (const path of temp) {
          graph.p_list[i][v_start].enqueue(path);
        }
      }
      try {
        applyWeightUpdates(win, resultIn);
        if (resultIn[v_start] == Infinity) {
          resultIn[v_start] = 0;
        }

        applyWeightUpdates(wout, resultOut);
      } catch (e) {
        if (e instanceof RangeError) {
          alert(`Zadajte celé číslo vrcholu od 1 do ${graph.V}.`);
        } else {
          alert('zly vstup');
        }
        return false;
      }
      w = [resultIn, resultOut];
      if (resultOut[v_start] == Infinity) {
        resultOut[v_start] = 0;
      }
    } else {
      /**
       * Parses a comma-separated list of graph weight values.
       * @param {*} str - comma-separated weight text
       * @returns {number[]|null}
       */
      const parseArray = (str) => {
        try {
          const values = str.split(',').map((value) => parseWeightValue(value));
          if (values.length > graph.V) {
            throw new RangeError('Too many vertex weights');
          }
          return values;
        } catch (e) {
          if (e instanceof RangeError) {
            alert(`Zadajte najviac ${graph.V} váh, jednu pre každý existujúci vrchol.`);
          } else {
            alert('Zlý vstup');
          }
          return null;
        }
      };

      const inArr = parseArray(win);
      const outArr = parseArray(wout);

      if (!inArr || !outArr) return false;

      w = [inArr, outArr];
    }
    const decreasedEdge = findWeightDecrease(v_start, w);
    if (decreasedEdge) {
      alert(
        `Zníženie váhy hrany ${decreasedEdge.from + 1} → ${decreasedEdge.to + 1} nie je povolené.`
      );
      return false;
    }

    try {
      graph.update(v_start, w);
    } catch (error) {
      if (error.cause) {
        alert(
          'Update vytvára viacero najkratších ciest medzi vrcholmi ' +
            `${error.cause[0]} a ${error.cause[1]}. Update bol zamietnutý.`
        );
        return false;
      }
      throw error;
    }

    restoreMainGraphPerspective();
    addUpdateCards(v_start);
    updateCytoscapeEdges(graph);
    return true;
  }
}
