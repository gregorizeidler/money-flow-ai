import { create } from 'zustand';

export type ArtifactKind = 'text' | 'code' | 'sheet' | 'image';

export interface UIArtifact {
  title: string;
  documentId: string;
  kind: ArtifactKind;
  content: string;
  isVisible: boolean;
  status: 'streaming' | 'idle';
}

interface ArtifactStore {
  artifact: UIArtifact;
  setArtifact: (artifact: Partial<UIArtifact> | ((current: UIArtifact) => UIArtifact)) => void;
}

export const useArtifact = create<ArtifactStore>((set) => ({
  artifact: {
    title: '',
    documentId: 'init',
    kind: 'text',
    content: '',
    isVisible: false,
    status: 'idle',
  },
  setArtifact: (update) =>
    set((state) => ({
      artifact: typeof update === 'function' ? update(state.artifact) : { ...state.artifact, ...update },
    })),
}));

