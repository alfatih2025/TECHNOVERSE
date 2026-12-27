export type ComponentCategory = 'Microcontrollers' | 'Sensors' | 'Actuators and Outputs' | 'Electronic Components' | 'Motor Drivers' | 'Communication Modules';
export type SimulationStatus = 'supported' | 'planned' | 'informational' | 'not-supported';
export type DocumentationStatus = 'complete' | 'partial' | 'review-needed';

export interface TechnicalSpecification {
  label: string;
  value: string;
  unit?: string;
  condition?: string;
  sourceUrl?: string;
}

export interface ComponentPin {
  label: string;
  type: 'power' | 'ground' | 'input' | 'output' | 'communication' | 'special';
  function: string;
  voltageNote?: string;
  alternateFunctions?: string[];
  safetyNote?: string;
}

export interface WiringInstruction {
  requiredController?: string;
  additionalComponents?: string[];
  connections: { from: string; to: string; purpose: string }[];
  notes: string[];
  steps: string[];
}

export interface CodeExample {
  title: string;
  target: string;
  language: string;
  code: string;
  expectedBehavior: string;
  tested: false;
}

export interface ReferenceLink {
  title: string;
  url: string;
  kind: 'datasheet' | 'official-product' | 'reference';
}

export interface CatalogComponent {
  id: string;
  slug: string;
  name: string;
  category: ComponentCategory;
  subcategory?: string;
  manufacturer?: string;
  model?: string;
  variant?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageSourceUrl?: string;
  pinoutImageUrl?: string;
  shortDescription: string;
  description: string;
  applications: string[];
  advantages: string[];
  limitations: string[];
  safetyNotes: string[];
  specifications: TechnicalSpecification[];
  operatingVoltage?: string;
  logicVoltage?: string;
  communicationProtocols?: string[];
  interfaces?: string[];
  compatibleControllers?: string[];
  pins?: ComponentPin[];
  wiringInstructions?: WiringInstruction[];
  exampleCode?: CodeExample[];
  datasheetUrl?: string;
  referenceUrls: ReferenceLink[];
  simulationStatus: SimulationStatus;
  documentationStatus: DocumentationStatus;
  tags: string[];
}
