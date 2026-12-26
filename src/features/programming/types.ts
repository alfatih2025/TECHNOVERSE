export type ProgramInstruction =
  | { type: 'serial-print'; message: string }
  | { type: 'serial-print-variable'; name: string }
  | { type: 'delay'; milliseconds: number }
  | { type: 'digital-write'; pin: number; value: 'HIGH' | 'LOW' }
  | { type: 'set-number'; name: string; value: number }
  | { type: 'if-number'; name: string; operator: '==' | '>' | '<' | '>=' | '<='; value: number; thenBody: ProgramInstruction[]; elseBody: ProgramInstruction[] }
  | { type: 'repeat'; count: number; body: ProgramInstruction[] }
  | { type: 'unsupported'; blockType: string };

export interface EducationalProgram {
  schemaVersion: 1;
  instructions: ProgramInstruction[];
}

export interface SerialEvent {
  id: string;
  timestamp: string;
  severity: 'log' | 'warning' | 'error';
  message: string;
}

export interface ProgrammingSnippet {
  id: string;
  name: string;
  schemaVersion: 1;
  source: string;
  workspace: Record<string, unknown>;
  updatedAt: string;
  mode?: 'blocks'|'code';
}
