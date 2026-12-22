'use strict';

const Exercises = {
  questions: [
    // === POMPSTAND ===
    {
      id: 'p1', category: 'infuus', type: 'pompstand', level: 1,
      situatie: 'Een patiënt op de interne afdeling krijgt 500 ml NaCl 0,9% toegediend. Het infuus moet in 4 uur inlopen.',
      vraag: 'Welke pompstand stel je in?',
      inputs: { volumeMl: 500, timeHours: 4 },
      antwoord: 125, eenheid: 'ml/uur',
      uitleg: '500 ml ÷ 4 uur = 125 ml/uur',
      stappen: [
        'Volume: 500 ml', 'Tijd: 4 uur', 'Formule: volume ÷ tijd', '500 ÷ 4 = 125 ml/uur',
      ],
      veelgemaakteFout: 'Niet omrekenen van uren → minuten is hier niet nodig, maar controleer altijd de tijdseenheid.',
    },
    {
      id: 'p2', category: 'infuus', type: 'pompstand', level: 1,
      situatie: 'Postoperatieve patiënt. Ringerslactaat 1000 ml moet in 8 uur inlopen.',
      vraag: 'Welke pompstand stel je in?',
      inputs: { volumeMl: 1000, timeHours: 8 },
      antwoord: 125, eenheid: 'ml/uur',
      uitleg: '1000 ml ÷ 8 uur = 125 ml/uur',
      stappen: ['Volume: 1000 ml', 'Tijd: 8 uur', '1000 ÷ 8 = 125 ml/uur'],
      veelgemaakteFout: 'Vergeten dat 1000 ml in 8 uur dezelfde pompstand geeft als 500 ml in 4 uur.',
    },
    {
      id: 'p3', category: 'infuus', type: 'pompstand', level: 2,
      situatie: 'Patiënt op de chirurgische afdeling. 750 ml glucose 5% moet in 6 uur en 30 minuten inlopen.',
      vraag: 'Welke pompstand stel je in (afgerond op hele ml/uur)?',
      inputs: { volumeMl: 750, timeHours: 6.5 },
      antwoord: 115, eenheid: 'ml/uur',
      uitleg: '6 uur 30 minuten = 6,5 uur. 750 ÷ 6,5 = 115,38 ≈ 115 ml/uur',
      stappen: ['6 uur 30 min = 6 + 30/60 = 6,5 uur', '750 ÷ 6,5 = 115,38...', 'Afgerond: 115 ml/uur'],
      veelgemaakteFout: '6 uur 30 minuten niet omrekenen naar 6,5 uur decimaal.',
    },
    {
      id: 'p4', category: 'infuus', type: 'pompstand', level: 2,
      situatie: 'SEH-patiënt. 500 ml NaCl moet in 1 uur 30 minuten toegediend worden.',
      vraag: 'Welke pompstand stel je in?',
      inputs: { volumeMl: 500, timeHours: 1.5 },
      antwoord: 333, eenheid: 'ml/uur',
      uitleg: '1 uur 30 min = 1,5 uur. 500 ÷ 1,5 = 333,33 ≈ 333 ml/uur',
      stappen: ['1 uur 30 min = 1,5 uur', '500 ÷ 1,5 = 333,33 ml/uur', 'Afgerond: 333 ml/uur'],
      veelgemaakteFout: '1,5 uur verwarren met 1,3 uur (30 minuten = 0,5 uur, niet 0,3 uur).',
    },
    {
      id: 'p5', category: 'infuus', type: 'pompstand', level: 3,
      situatie: 'Geriatrische patiënt. 250 ml glucose-zoutinfuus moet in 2 uur 15 minuten inlopen.',
      vraag: 'Welke pompstand stel je in (afgerond)?',
      inputs: { volumeMl: 250, timeHours: 2.25 },
      antwoord: 111, eenheid: 'ml/uur',
      uitleg: '2 uur 15 min = 2,25 uur. 250 ÷ 2,25 = 111,11 ≈ 111 ml/uur',
      stappen: ['2 uur 15 min = 2 + 15/60 = 2,25 uur', '250 ÷ 2,25 = 111,11', 'Afgerond: 111 ml/uur'],
      veelgemaakteFout: '15 minuten als 0,15 uur invoeren in plaats van 0,25 uur.',
    },

    // === DRUPPELSNELHEID ===
    {
      id: 'd1', category: 'infuus', type: 'druppelsnelheid', level: 1,
      situatie: 'Een patiënt op de verpleegafdeling krijgt een infuus van 500 ml via een zwaartekrachtset met druppelfactor 20. Toedieningstijd: 4 uur.',
      vraag: 'Hoeveel druppels per minuut stel je in?',
      inputs: { volumeMl: 500, timeMinutes: 240, dropFactor: 20 },
      antwoord: 42, eenheid: 'druppels/min',
      uitleg: '(500 × 20) ÷ 240 = 10.000 ÷ 240 = 41,67 ≈ 42 druppels/min',
      stappen: ['Totaal druppels: 500 × 20 = 10.000', 'Tijd in minuten: 4 × 60 = 240', '10.000 ÷ 240 = 41,67', 'Afgerond: 42 druppels/min'],
      veelgemaakteFout: 'Tijd in uren invoeren in plaats van minuten.',
    },
    {
      id: 'd2', category: 'infuus', type: 'druppelsnelheid', level: 2,
      situatie: '1000 ml NaCl via infuusset (druppelfactor 15) in 8 uur.',
      vraag: 'Bereken de druppelsnelheid.',
      inputs: { volumeMl: 1000, timeMinutes: 480, dropFactor: 15 },
      antwoord: 31, eenheid: 'druppels/min',
      uitleg: '(1000 × 15) ÷ 480 = 15.000 ÷ 480 = 31,25 ≈ 31 druppels/min',
      stappen: ['1000 × 15 = 15.000 druppels', '8 uur × 60 = 480 min', '15.000 ÷ 480 = 31,25', 'Afgerond: 31 druppels/min'],
      veelgemaakteFout: 'Druppelfactor 15 versus 20 verwarren.',
    },

    // === MEDICATIE ===
    {
      id: 'm1', category: 'medicatie', type: 'tabletten', level: 1,
      situatie: 'Voorgeschreven: Paracetamol 1000 mg. Beschikbaar: Paracetamol 500 mg per tablet.',
      vraag: 'Hoeveel tabletten geef je?',
      inputs: { prescribedMg: 1000, availableMg: 500 },
      antwoord: 2, eenheid: 'tabletten',
      uitleg: '1000 ÷ 500 = 2 tabletten',
      stappen: ['Voorgeschreven: 1000 mg', 'Per tablet: 500 mg', '1000 ÷ 500 = 2 tabletten'],
      veelgemaakteFout: 'Andersom delen: 500 ÷ 1000 = 0,5 (onjuist).',
    },
    {
      id: 'm2', category: 'medicatie', type: 'tabletten', level: 1,
      situatie: 'Metformine 850 mg voorgeschreven. Beschikbaar: 425 mg per tablet.',
      vraag: 'Hoeveel tabletten?',
      inputs: { prescribedMg: 850, availableMg: 425 },
      antwoord: 2, eenheid: 'tabletten',
      uitleg: '850 ÷ 425 = 2 tabletten',
      stappen: ['850 ÷ 425 = 2 tabletten'],
      veelgemaakteFout: 'Niet realiseren dat 850 exact deelbaar is door 425.',
    },
    {
      id: 'm3', category: 'medicatie', type: 'vloeibare-medicatie', level: 2,
      situatie: 'Voorgeschreven: Amoxicilline 250 mg. Beschikbaar: suspensie 500 mg / 10 ml.',
      vraag: 'Hoeveel ml geef je?',
      inputs: { prescribedMg: 250, stockMg: 500, stockMl: 10 },
      antwoord: 5, eenheid: 'ml',
      uitleg: '(250 ÷ 500) × 10 = 0,5 × 10 = 5 ml',
      stappen: ['(250 ÷ 500) = 0,5', '0,5 × 10 ml = 5 ml'],
      veelgemaakteFout: '250 ÷ 10 = 25 (verkeerd, je deelt door sterkte niet door volume).',
    },
    {
      id: 'm4', category: 'medicatie', type: 'mg-per-ml', level: 2,
      situatie: 'Haloperidol 5 mg voorgeschreven. Ampul bevat 5 mg/ml (2 ml ampul).',
      vraag: 'Hoeveel ml trek je op?',
      inputs: { doseMg: 5, concentrationMgMl: 5 },
      antwoord: 1, eenheid: 'ml',
      uitleg: '5 ÷ 5 = 1 ml',
      stappen: ['Voorgeschreven: 5 mg', 'Concentratie: 5 mg/ml', '5 ÷ 5 = 1 ml'],
      veelgemaakteFout: 'De hele ampul (2 ml) geven in plaats van te berekenen hoeveel nodig is.',
    },

    // === DOSERING ===
    {
      id: 'ds1', category: 'dosering', type: 'mg-per-kg', level: 2,
      situatie: 'Kind (pediatrische afdeling), gewicht 25 kg. Ibuprofen 10 mg/kg voorgeschreven.',
      vraag: 'Bereken de enkelvoudige dosis.',
      inputs: { weightKg: 25, dosePerKg: 10 },
      antwoord: 250, eenheid: 'mg',
      uitleg: '25 kg × 10 mg/kg = 250 mg',
      stappen: ['Gewicht: 25 kg', 'Dosis: 10 mg/kg', '25 × 10 = 250 mg'],
      veelgemaakteFout: 'Dagdosis berekenen in plaats van enkelvoudige dosis.',
    },
    {
      id: 'ds2', category: 'dosering', type: 'mg-per-kg-dag', level: 3,
      situatie: 'Patiënt 60 kg. Ceftriaxon 50 mg/kg/dag, 1× daags.',
      vraag: 'Bereken de enkelvoudige dosis.',
      inputs: { weightKg: 60, dosePerKgDay: 50, timesPerDay: 1 },
      antwoord: 3000, eenheid: 'mg',
      uitleg: '60 × 50 = 3000 mg/dag. 3000 ÷ 1 = 3000 mg per gift.',
      stappen: ['Dagdosis: 60 × 50 = 3000 mg', 'Frequentie: 1× per dag', '3000 ÷ 1 = 3000 mg per gift'],
      veelgemaakteFout: 'mg/kg/dag verwarren met mg/kg per gift.',
    },

    // === VOCHT ===
    {
      id: 'v1', category: 'vocht', type: 'urineproductie', level: 2,
      situatie: 'Een patiënt produceert 300 ml urine in 6 uur. Gewicht: 75 kg.',
      vraag: 'Bereken de urineproductie in ml/kg/uur.',
      inputs: { volumeMl: 300, weightKg: 75, timeHours: 6 },
      antwoord: 0.67, eenheid: 'ml/kg/uur',
      uitleg: '300 ÷ 75 ÷ 6 = 0,67 ml/kg/uur',
      stappen: ['300 ÷ 75 = 4 ml/kg', '4 ÷ 6 = 0,67 ml/kg/uur'],
      veelgemaakteFout: 'Gewicht niet in de berekening meenemen.',
    },

    // === VERDUNNING ===
    {
      id: 'vd1', category: 'verdunning', type: 'verdunning', level: 3,
      situatie: 'Je hebt een stock van 10 mg/ml. Je wilt een eindoplossing van 2 mg/ml in een totaal volume van 10 ml.',
      vraag: 'Hoeveel ml van de stock heb je nodig?',
      inputs: { c1: 10, v1: null, c2: 2, v2: 10 },
      antwoord: 2, eenheid: 'ml stock',
      uitleg: 'C1×V1 = C2×V2 → 10×V1 = 2×10 → V1 = 20÷10 = 2 ml',
      stappen: ['C1=10, V1=?, C2=2, V2=10', '10 × V1 = 2 × 10', 'V1 = 20 ÷ 10 = 2 ml', 'Daarna: 2 ml stock + 8 ml oplosmiddel = 10 ml'],
      veelgemaakteFout: 'V2 (eindvolume) verwarren met het toe te voegen oplosmiddel.',
    },

    // === EENHEDEN ===
    {
      id: 'e1', category: 'eenheden', type: 'gewicht-converter', level: 1,
      situatie: 'De dosis is uitgeschreven als 0,5 mg. Jouw berekening gaat in µg.',
      vraag: 'Hoeveel µg is 0,5 mg?',
      inputs: { value: 0.5, from: 'mg', to: 'µg' },
      antwoord: 500, eenheid: 'µg',
      uitleg: '0,5 × 1000 = 500 µg',
      stappen: ['1 mg = 1000 µg', '0,5 × 1000 = 500 µg'],
      veelgemaakteFout: '0,5 ÷ 1000 = 0,0005 (richting omgedraaid).',
    },
  ],

  // Genereer willekeurige oefenvraag per categorie/niveau
  getRandom(category = null, level = null, exclude = []) {
    let pool = this.questions.filter(q => !exclude.includes(q.id));
    if (category) pool = pool.filter(q => q.category === category);
    if (level) pool = pool.filter(q => q.level <= level);
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  },

  // Controleer antwoord (met tolerantie voor afrondingen)
  checkAnswer(question, userAnswer) {
    const parsed = parseFloat(String(userAnswer).replace(',', '.'));
    if (isNaN(parsed)) return { correct: false, message: 'Voer een geldig getal in.' };
    const tolerance = Math.abs(question.antwoord) * 0.005 + 0.5; // 0.5% tolerantie + 0.5 absoluut
    const correct = Math.abs(parsed - question.antwoord) <= tolerance;
    return {
      correct,
      userAnswer: parsed,
      correctAnswer: question.antwoord,
      eenheid: question.eenheid,
      message: correct
        ? `✅ Correct! ${question.antwoord} ${question.eenheid}`
        : `❌ Jouw antwoord: ${parsed} ${question.eenheid}. Juist antwoord: ${question.antwoord} ${question.eenheid}.`,
    };
  },

  categories: [
    { id: 'infuus', label: 'Infuus & pompen', icon: '💧' },
    { id: 'medicatie', label: 'Medicatie', icon: '💊' },
    { id: 'dosering', label: 'Dosering', icon: '⚖️' },
    { id: 'verdunning', label: 'Verdunning', icon: '🧪' },
    { id: 'vocht', label: 'Vochtbalans', icon: '📊' },
    { id: 'eenheden', label: 'Eenheden', icon: '🧮' },
  ],

  levels: [
    { id: 1, label: 'MBO Basis', kleur: '#10B981', beschrijving: 'Pompen, tabletten, vochtbalans' },
    { id: 2, label: 'MBO Gevorderd', kleur: '#F59E0B', beschrijving: 'Complexere situaties, combinaties' },
    { id: 3, label: 'HBO Basis', kleur: '#EF4444', beschrijving: 'Mg/kg doseringen, verdunning' },
    { id: 4, label: 'HBO Gevorderd', kleur: '#8B5CF6', beschrijving: 'Complexe farmacologie, BSA, kalium' },
  ],
};
