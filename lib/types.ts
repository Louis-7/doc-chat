export interface LoadedDocument {
  text: string;
  source: string;
  extension: string;
}

export interface Chunk {
  text: string;
  source: string;
  chunkIndex: number;
}
