import { useEffect, useRef } from 'react';
import * as Blockly from 'blockly';
import type { EducationalProgram, ProgramInstruction } from '../types';
import { generateEducationalCode } from '../services/programAdapter';

type BlockDefinition = { init(this: Blockly.Block): void };

const blockDefinitions: Record<string, BlockDefinition> = {
  tv_start: {
    init() {
      this.appendDummyInput().appendField('Saat program mulai');
      this.appendStatementInput('DO').setCheck(null);
      this.setColour('#286b83');
      this.setNextStatement(false);
      this.setTooltip('Titik awal program TECHNOVERSE.');
    },
  },
  tv_serial_print: {
    init() {
      this.appendDummyInput().appendField('Serial: cetak').appendField(new Blockly.FieldTextInput('Halo TECHNOVERSE'), 'MESSAGE');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour('#4772a8');
      this.setTooltip('Mengirim satu baris ke monitor serial virtual.');
    },
  },
  tv_serial_variable: {
    init() {
      this.appendDummyInput().appendField('Serial: cetak variabel').appendField(new Blockly.FieldTextInput('counter'), 'NAME');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour('#4772a8');
      this.setTooltip('Mencetak nilai variabel numerik ke monitor serial virtual.');
    },
  },
  tv_delay: {
    init() {
      this.appendDummyInput().appendField('Tunggu').appendField(new Blockly.FieldNumber(250, 0, 5000, 50), 'MS').appendField('milidetik');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour('#735da3');
      this.setTooltip('Menunggu dalam batas adapter.');
    },
  },
  tv_digital_write: {
    init() {
      this.appendDummyInput().appendField('Set pin digital').appendField(new Blockly.FieldDropdown([['13','13'],['2','2'],['4','4'],['5','5']]), 'PIN').appendField(new Blockly.FieldDropdown([['HIGH','HIGH'],['LOW','LOW']]), 'VALUE');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour('#43845f');
      this.setTooltip('Hardware belum aktif karena simulator Phase 4 belum tersedia.');
    },
  },
  tv_repeat: {
    init() {
      this.appendDummyInput().appendField('Ulangi').appendField(new Blockly.FieldNumber(3, 0, 100, 1), 'TIMES').appendField('kali');
      this.appendStatementInput('DO').setCheck(null);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour('#a36c35');
      this.setTooltip('Jumlah pengulangan dibatasi oleh adapter.');
    },
  },
  tv_set_number: {
    init() {
      this.appendDummyInput().appendField('Atur angka').appendField(new Blockly.FieldTextInput('counter'), 'NAME').appendField('=').appendField(new Blockly.FieldNumber(0, -1000000, 1000000, 1), 'VALUE');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour('#55845d');
      this.setTooltip('Menyimpan angka dalam variabel lokal program terbatas.');
    },
  },
  tv_if_number: {
    init() {
      this.appendDummyInput().appendField('Jika').appendField(new Blockly.FieldTextInput('counter'), 'NAME')
        .appendField(new Blockly.FieldDropdown([['=','=='],['>','>'],['<','<'],['≥','>='],['≤','<=']]), 'OP')
        .appendField(new Blockly.FieldNumber(0, -1000000, 1000000, 1), 'VALUE');
      this.appendStatementInput('DO').appendField('maka');
      this.appendStatementInput('ELSE').appendField('jika tidak');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour('#8b659b');
      this.setTooltip('Menguji variabel numerik internal. Tidak membaca hardware.');
    },
  },
};

let definitionsRegistered = false;
function registerBlocks() {
  if (definitionsRegistered) return;
  Object.entries(blockDefinitions).forEach(([type, definition]) => { Blockly.Blocks[type] = definition; });
  definitionsRegistered = true;
}

function statementToInstructions(first: Blockly.Block | null, depth = 0): ProgramInstruction[] {
  if (depth > 8) return [{ type: 'unsupported', blockType: 'maximum nesting depth exceeded' }];
  const instructions: ProgramInstruction[] = [];
  let block = first;
  while (block) {
    if (block.type === 'tv_serial_print') {
      instructions.push({ type: 'serial-print', message: String(block.getFieldValue('MESSAGE') ?? '') });
    } else if(block.type==='tv_serial_variable'){
      instructions.push({type:'serial-print-variable',name:String(block.getFieldValue('NAME')??'')});
    } else if (block.type === 'tv_delay') {
      instructions.push({ type: 'delay', milliseconds: Number(block.getFieldValue('MS')) });
    } else if (block.type === 'tv_digital_write') {
      instructions.push({
        type: 'digital-write',
        pin: Number(block.getFieldValue('PIN')),
        value: block.getFieldValue('VALUE') === 'LOW' ? 'LOW' : 'HIGH',
      });
    } else if (block.type === 'tv_repeat') {
      instructions.push({
        type: 'repeat',
        count: Number(block.getFieldValue('TIMES')),
        body: statementToInstructions(block.getInputTargetBlock('DO'), depth + 1),
      });
    } else if(block.type==='tv_set_number'){
      instructions.push({type:'set-number',name:String(block.getFieldValue('NAME')??''),value:Number(block.getFieldValue('VALUE'))});
    } else if(block.type==='tv_if_number'){
      instructions.push({
        type:'if-number',
        name:String(block.getFieldValue('NAME')??''),
        operator:block.getFieldValue('OP') as '=='|'>'|'<'|'>='|'<=',
        value:Number(block.getFieldValue('VALUE')),
        thenBody:statementToInstructions(block.getInputTargetBlock('DO'),depth+1),
        elseBody:statementToInstructions(block.getInputTargetBlock('ELSE'),depth+1),
      });
    } else {
      instructions.push({ type: 'unsupported', blockType: block.type });
    }
    block = block.getNextBlock();
  }
  return instructions;
}

function workspaceToProgram(workspace: Blockly.WorkspaceSvg): EducationalProgram {
  const start = workspace.getTopBlocks(true).find(block => block.type === 'tv_start');
  if (!start) return { schemaVersion: 1, instructions: [{ type: 'unsupported', blockType: 'missing program start block' }] };
  return { schemaVersion: 1, instructions: statementToInstructions(start.getInputTargetBlock('DO')) };
}

function createInitialWorkspace(workspace: Blockly.WorkspaceSvg) {
  const start = workspace.newBlock('tv_start');
  const print = workspace.newBlock('tv_serial_print');
  start.initSvg(); start.render(); print.initSvg(); print.render();
  print.setFieldValue('Mulai belajar dengan TECHNOVERSE', 'MESSAGE');
  const startConnection = start.getInput('DO')?.connection;
  if (startConnection && print.previousConnection) startConnection.connect(print.previousConnection);
  start.moveBy(70, 60);
  workspace.scrollCenter();
}

export function BlocklyEditor({
  resetKey,
  example,
  savedWorkspace,
  onChange,
}: {
  resetKey: number;
  example: 'serial' | 'blink';
  savedWorkspace?: Record<string, unknown>;
  onChange: (program: EducationalProgram, source: string, workspace: Record<string, unknown>) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const savedWorkspaceRef = useRef(savedWorkspace);
  savedWorkspaceRef.current = savedWorkspace;

  useEffect(() => {
    if (!containerRef.current) return;
    registerBlocks();
    const workspace = Blockly.inject(containerRef.current, {
      toolbox: {
        kind: 'categoryToolbox',
        contents: [
          { kind: 'category', name: 'Program', colour: '#286b83', contents: [{ kind: 'block', type: 'tv_start' }] },
          { kind: 'category', name: 'Output', colour: '#4772a8', contents: [{ kind: 'block', type: 'tv_serial_print' }, { kind: 'block', type: 'tv_serial_variable' }, { kind: 'block', type: 'tv_digital_write' }] },
          { kind: 'category', name: 'Kendali & variabel', colour: '#735da3', contents: [{ kind: 'block', type: 'tv_delay' }, { kind: 'block', type: 'tv_repeat' }, { kind: 'block', type: 'tv_set_number' }, { kind: 'block', type: 'tv_if_number' }] },
        ],
      },
      renderer: 'zelos',
      grid: { spacing: 20, length: 3, colour: '#26384b', snap: true },
      zoom: { controls: true, wheel: true, startScale: 0.9, maxScale: 1.5, minScale: 0.5 },
      trashcan: true,
      sounds: false,
    });

    if (savedWorkspaceRef.current) {
      try {
        Blockly.serialization.workspaces.load(savedWorkspaceRef.current, workspace);
      } catch (error) {
        console.error('Could not restore the saved Blockly workspace.', error);
        createInitialWorkspace(workspace);
      }
    } else {
      if (example === 'serial') {
        createInitialWorkspace(workspace);
      } else {
        const start = workspace.newBlock('tv_start');
        const high = workspace.newBlock('tv_digital_write');
        const waitHigh = workspace.newBlock('tv_delay');
        const low = workspace.newBlock('tv_digital_write');
        const waitLow = workspace.newBlock('tv_delay');
        [start, high, waitHigh, low, waitLow].forEach(block => { block.initSvg(); block.render(); });
        high.setFieldValue('13', 'PIN'); high.setFieldValue('HIGH', 'VALUE');
        waitHigh.setFieldValue(500, 'MS');
        low.setFieldValue('13', 'PIN'); low.setFieldValue('LOW', 'VALUE');
        waitLow.setFieldValue(500, 'MS');
        const startConnection = start.getInput('DO')?.connection;
        if (startConnection && high.previousConnection) startConnection.connect(high.previousConnection);
        if (high.nextConnection && waitHigh.previousConnection) high.nextConnection.connect(waitHigh.previousConnection);
        if (waitHigh.nextConnection && low.previousConnection) waitHigh.nextConnection.connect(low.previousConnection);
        if (low.nextConnection && waitLow.previousConnection) low.nextConnection.connect(waitLow.previousConnection);
        start.moveBy(70, 60);
        workspace.scrollCenter();
      }
    }

    const emit = () => {
      const program = workspaceToProgram(workspace);
      const source = `void setup() {\n  Serial.begin(9600);\n${generateEducationalCode(program.instructions, 1)}\n}\n\nvoid loop() {\n  // Add supported blocks to define a program.\n}`;
      onChangeRef.current(program, source, Blockly.serialization.workspaces.save(workspace) as Record<string, unknown>);
    };
    const listener = (event: Blockly.Events.Abstract) => {
      if (!event.isUiEvent) emit();
    };
    workspace.addChangeListener(listener);
    emit();
    const observer = new ResizeObserver(() => Blockly.svgResize(workspace));
    observer.observe(containerRef.current);
    return () => {
      observer.disconnect();
      workspace.dispose();
    };
  }, [resetKey, example]);

  return <div className="blockly-editor-host" ref={containerRef} aria-label="Blockly visual programming workspace"/>;
}
