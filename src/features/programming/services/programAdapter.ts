import type { EducationalProgram, ProgramInstruction, SerialEvent } from '../types';

export interface ExecutionLimits {
  maxInstructions: number;
  maxLoopIterations: number;
  maxDelayMs: number;
  maxWallTimeMs: number;
  maxSerialEvents: number;
}

export const defaultExecutionLimits: ExecutionLimits = {
  maxInstructions: 500,
  maxLoopIterations: 100,
  maxDelayMs: 2000,
  maxWallTimeMs: 3000,
  maxSerialEvents: 100,
};

export class UnsupportedProgramError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedProgramError';
  }
}

export class ProgramLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProgramLimitError';
  }
}

export function validateProgram(program: EducationalProgram, limits = defaultExecutionLimits) {
  if (program.schemaVersion !== 1) throw new UnsupportedProgramError('Versi program tidak didukung.');
  let instructionCount = 0;
  let loopCount = 0;
  const inspect = (instructions: ProgramInstruction[], depth: number) => {
    if (depth > 8) throw new ProgramLimitError('Kedalaman blok terlalu besar (maksimum 8).');
    for (const instruction of instructions) {
      instructionCount++;
      if (instructionCount > limits.maxInstructions) throw new ProgramLimitError('Program melewati batas instruksi.');
      if (instruction.type === 'unsupported') {
        throw new UnsupportedProgramError(`Blok "${instruction.blockType}" belum didukung oleh adapter.`);
      }
      if (instruction.type === 'digital-write') {
        throw new UnsupportedProgramError('Digital Write belum dapat mengendalikan pin: simulator Phase 4 belum tersedia.');
      }
      if(instruction.type==='serial-print-variable'&&!/^[A-Za-z_][A-Za-z0-9_]{0,31}$/.test(instruction.name)){
        throw new ProgramLimitError('Nama variabel serial tidak valid.');
      }
      if (instruction.type === 'set-number' && (!/^[A-Za-z_][A-Za-z0-9_]{0,31}$/.test(instruction.name) || !Number.isFinite(instruction.value))) {
        throw new ProgramLimitError('Nama variabel atau nilai variabel tidak valid.');
      }
      if (instruction.type === 'delay' && (!Number.isInteger(instruction.milliseconds) || instruction.milliseconds < 0 || instruction.milliseconds > limits.maxDelayMs)) {
        throw new ProgramLimitError(`Delay harus bernilai 0–${limits.maxDelayMs} ms.`);
      }
      if (instruction.type === 'repeat') {
        loopCount += instruction.count;
        if (!Number.isInteger(instruction.count) || instruction.count < 0 || instruction.count > limits.maxLoopIterations || loopCount > limits.maxLoopIterations) {
          throw new ProgramLimitError(`Total iterasi dibatasi ${limits.maxLoopIterations}.`);
        }
        inspect(instruction.body, depth + 1);
      }
      if(instruction.type==='if-number'){
        if(!/^[A-Za-z_][A-Za-z0-9_]{0,31}$/.test(instruction.name)||!Number.isFinite(instruction.value)){
          throw new ProgramLimitError('Kondisi variabel tidak valid.');
        }
        inspect(instruction.thenBody,depth+1);
        inspect(instruction.elseBody,depth+1);
      }
    }
  };
  inspect(program.instructions, 0);
  return { instructionCount, loopCount };
}

export function generateEducationalCode(instructions: ProgramInstruction[], indent = 0): string {
  const pad = '  '.repeat(indent);
  return instructions.map((instruction) => {
    if (instruction.type === 'serial-print') return `${pad}Serial.println(${JSON.stringify(instruction.message)});`;
    if(instruction.type==='serial-print-variable')return `${pad}Serial.println(${instruction.name});`;
    if (instruction.type === 'delay') return `${pad}delay(${instruction.milliseconds});`;
    if (instruction.type === 'digital-write') return `${pad}digitalWrite(${instruction.pin}, ${instruction.value});`;
    if (instruction.type === 'set-number') return `${pad}float ${instruction.name} = ${instruction.value};`;
    if (instruction.type === 'if-number') return `${pad}if (${instruction.name} ${instruction.operator} ${instruction.value}) {\n${generateEducationalCode(instruction.thenBody, indent + 1)}\n${pad}} else {\n${generateEducationalCode(instruction.elseBody, indent + 1)}\n${pad}}`;
    if (instruction.type === 'repeat') return `${pad}for (int i = 0; i < ${instruction.count}; i++) {\n${generateEducationalCode(instruction.body, indent + 1)}\n${pad}}`;
    return `${pad}// Unsupported block: ${instruction.blockType}`;
  }).join('\n');
}

export async function executeEducationalProgram(
  program: EducationalProgram,
  emit: (event: SerialEvent) => void,
  signal: AbortSignal,
  limits = defaultExecutionLimits,
) {
  validateProgram(program, limits);
  const started = Date.now();
  let executed = 0;
  let eventCount = 0;
  const variables:Record<string,number>={};

  const run = async (instructions: ProgramInstruction[]): Promise<void> => {
    for (const instruction of instructions) {
      if (signal.aborted) throw new DOMException('Program stopped.', 'AbortError');
      if (Date.now() - started > limits.maxWallTimeMs) throw new ProgramLimitError('Program dihentikan karena melewati batas waktu.');
      executed++;
      if (executed > limits.maxInstructions) throw new ProgramLimitError('Program melewati batas instruksi.');
      if (instruction.type === 'serial-print') {
        if (eventCount >= limits.maxSerialEvents) throw new ProgramLimitError('Output serial mencapai batas maksimum.');
        emit({ id: crypto.randomUUID(), timestamp: new Date().toISOString(), severity: 'log', message: instruction.message });
        eventCount++;
      } else if(instruction.type==='serial-print-variable'){
        if(eventCount>=limits.maxSerialEvents)throw new ProgramLimitError('Output serial mencapai batas maksimum.');
        emit({id:crypto.randomUUID(),timestamp:new Date().toISOString(),severity:'log',message:String(variables[instruction.name]??0)});
        eventCount++;
      } else if (instruction.type === 'delay') {
        await new Promise<void>((resolve, reject) => {
          const finish=()=>{signal.removeEventListener('abort',abort);resolve();};
          const abort=()=>{clearTimeout(timer);signal.removeEventListener('abort',abort);reject(new DOMException('Program stopped.','AbortError'));};
          const timer=setTimeout(finish,instruction.milliseconds);
          signal.addEventListener('abort',abort,{once:true});
        });
      } else if (instruction.type === 'repeat') {
        for (let index = 0; index < instruction.count; index++) await run(instruction.body);
      } else if(instruction.type==='set-number'){
        variables[instruction.name]=instruction.value;
      } else if(instruction.type==='if-number'){
        const left=variables[instruction.name]??0;
        const conditions={
          '==':left===instruction.value,
          '>':left>instruction.value,
          '<':left<instruction.value,
          '>=':left>=instruction.value,
          '<=':left<=instruction.value,
        };
        await run(conditions[instruction.operator]?instruction.thenBody:instruction.elseBody);
      }
    }
  };

  await run(program.instructions);
  return { executedInstructions: executed, serialEvents: eventCount, durationMs: Date.now() - started };
}
