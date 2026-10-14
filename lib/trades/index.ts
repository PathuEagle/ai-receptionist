export type TradeConfig = {
  slug: string;
  displayName: string;
  headline: string;
  subhead: string;
  emergencyDefinition: string;
  emergencySafetyScript: string;
  intakeQuestions: { field: string; question: string }[];
  defaultServicesOffered: string[];
  neverDoRules: string[];
  transferTriggers: string[];
  dashboardTags: string[];
};

export const trades: Record<string, TradeConfig> = {
  hvac: {
    slug: 'hvac',
    displayName: 'HVAC',
    headline: 'Stop missing HVAC calls during extreme weather.',
    subhead: 'Our AI answers instantly, flags gas leaks, and books tune-ups while you are in the attic.',
    emergencyDefinition: 'No heat in freezing weather, no cooling for vulnerable people, gas smell, carbon monoxide alarm, burning smell or smoke.',
    emergencySafetyScript: 'If you smell gas or have a CO alarm, leave the building immediately and call 911 or your gas utility emergency line first.',
    intakeQuestions: [
      { field: 'system_type', question: 'Is this for a furnace, AC, or heat pump?' },
      { field: 'issue', question: 'What seems to be the problem?' }
    ],
    defaultServicesOffered: ['Repair', 'Tune-up', 'Install/Replacement', 'Thermostat', 'Ductwork'],
    neverDoRules: ['Diagnose the cause', 'Promise a repair time', 'Quote a price unless approved'],
    transferTriggers: ['Gas or CO', 'Upset caller', 'Commercial account'],
    dashboardTags: ['Repair', 'Tune-up', 'Install', 'Emergency']
  },
  plumbing: {
    slug: 'plumbing',
    displayName: 'Plumbing',
    headline: 'Never lose a plumbing emergency to voicemail.',
    subhead: 'Our AI catches every burst pipe and clogged drain, 24/7.',
    emergencyDefinition: 'Burst pipe, active flooding, sewage backup, no water to the whole home.',
    emergencySafetyScript: 'If there is active flooding, please shut off the main water valve if you know where it is safely located.',
    intakeQuestions: [
      { field: 'issue', question: 'What is leaking or blocked?' },
      { field: 'water_status', question: 'Is the water still running?' }
    ],
    defaultServicesOffered: ['Leak Repair', 'Clog/Drain Cleaning', 'Water Heater', 'Fixture Install'],
    neverDoRules: ['Guess the cause', 'Promise arrival time', 'Give DIY repair instructions'],
    transferTriggers: ['Active flooding', 'Sewage', 'Commercial building'],
    dashboardTags: ['Leak', 'Clog', 'Water Heater', 'Emergency']
  }
};