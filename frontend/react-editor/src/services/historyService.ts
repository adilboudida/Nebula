import { SceneData } from "../types";

export interface HistoryState {
  past: SceneData[];
  present: SceneData;
  future: SceneData[];
}

class HistoryService {
  private history: HistoryState = {
    past: [],
    present: {} as SceneData,
    future: [],
  };
  private maxHistorySize = 50;
  private onStateChangeCallback?: (state: HistoryState) => void;

  setStateChangeCallback(callback: (state: HistoryState) => void) {
    this.onStateChangeCallback = callback;
  }

  pushState(newState: SceneData) {
    if (
      !newState ||
      !newState.objects ||
      !newState.layers ||
      !newState.animations ||
      !newState.metadata
    ) {
      return;
    }

    if (
      this.history.present &&
      JSON.stringify(this.history.present) === JSON.stringify(newState)
    ) {
      return;
    }

    if (
      this.history.present &&
      this.history.present.objects &&
      this.history.present.layers
    ) {
      this.history.past.push(this.history.present);
    }

    this.history.present = { ...newState };
    this.history.future = [];

    if (this.history.past.length > this.maxHistorySize) {
      this.history.past.shift();
    }

    this.notifyStateChange();
  }

  undo(): SceneData | null {
    if (this.history.past.length === 0) {
      return null;
    }

    const previousState = this.history.past.pop()!;

    if (
      !previousState ||
      !previousState.objects ||
      !previousState.layers ||
      !previousState.animations ||
      !previousState.metadata
    ) {
      return null;
    }

    this.history.future.unshift(this.history.present);
    this.history.present = previousState;

    this.notifyStateChange();
    return this.history.present;
  }

  redo(): SceneData | null {
    if (this.history.future.length === 0) {
      return null;
    }

    const nextState = this.history.future.shift()!;

    if (
      !nextState ||
      !nextState.objects ||
      !nextState.layers ||
      !nextState.animations ||
      !nextState.metadata
    ) {
      return null;
    }

    this.history.past.push(this.history.present);
    this.history.present = nextState;

    this.notifyStateChange();
    return this.history.present;
  }

  canUndo(): boolean {
    return this.history.past.length > 0;
  }

  canRedo(): boolean {
    return this.history.future.length > 0;
  }

  getCurrentState(): SceneData {
    return this.history.present;
  }

  getHistoryState(): HistoryState {
    return { ...this.history };
  }

  clear() {
    this.history = {
      past: [],
      present: {} as SceneData,
      future: [],
    };
    this.notifyStateChange();
  }

  private notifyStateChange() {
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(this.getHistoryState());
    }
  }
}

export const historyService = new HistoryService();
