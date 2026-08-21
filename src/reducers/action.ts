// Shared shape for the legacy string-dispatched actions used by the
// pre-Toolkit reducers. Each reducer is progressively migrated to a slice.
export interface LegacyAction {
  type: string;
  payload?: any;
  dim?: any;
}
