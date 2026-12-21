'use strict';

const Calculations = {

  _round(value, decimals = 2) {
    return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  },

  _formatNum(value) {
    if (Number.isInteger(value)) return String(value);
    return value.toLocaleString('nl-NL', { maximumFractionDigits: 4 });
  },

  // 1. Pompstand ml/uur
  calculatePumpRate({ volumeMl, timeHours }) {
    const rate = volumeMl / timeHours;
    const rounded = Math.round(rate);
    const isRounded = rate !== rounded;
    return {
      type: 'pompstand',
      inputs: { volumeMl, timeHours },
      formula: 'ml/uur = volume (ml) ÷ tijd (uur)',
      steps: [
        { label: 'Gegeven: volume', value: `${volumeMl} ml` },
        { label: 'Gegeven: tijd', value: `${this._formatNum(timeHours)} uur` },
        { label: 'Formule', value: 'volume ÷ tijd' },
        { label: 'Invullen', value: `${volumeMl} ÷ ${this._formatNum(timeHours)}` },
        { label: 'Exact resultaat', value: `${this._formatNum(rate)} ml/uur` },
        ...(isRounded ? [{ label: 'Afgerond', value: `${rounded} ml/uur` }] : []),
      ],
      exactResult: rate,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'ml/uur',
      isRounded,
      exactDisplay: isRounded ? `Exact: ${this._round(rate, 2)} ml/uur` : null,
      verify: {
        formula: `${rounded} ml/uur × ${this._formatNum(timeHours)} uur = ${this._round(rounded * timeHours, 1)} ml`,
        ok: Math.abs(rounded * timeHours - volumeMl) / volumeMl < 0.02,
        text: `${rounded} × ${this._formatNum(timeHours)} = ${this._round(rounded * timeHours, 1)} ml (ingevoerd: ${volumeMl} ml)`,
      },
      warnings: rate > 500 ? ['⚠️ Controleer deze uitkomst. De berekende infuussnelheid is hoog. Vergelijk altijd met het voorschrift en lokaal protocol.'] : [],
    };
  },

  // 2. Toedieningsduur
  calculateInfusionTime({ volumeMl, rateMlPerHour }) {
    const timeHours = volumeMl / rateMlPerHour;
    const wholeHours = Math.floor(timeHours);
    const minutes = Math.round((timeHours - wholeHours) * 60);
    const displayTime = minutes > 0 ? `${wholeHours} uur ${minutes} min` : `${wholeHours} uur`;
    return {
      type: 'toedieningsduur',
      inputs: { volumeMl, rateMlPerHour },
      formula: 'tijd (uur) = volume (ml) ÷ pompstand (ml/uur)',
      steps: [
        { label: 'Gegeven: volume', value: `${volumeMl} ml` },
        { label: 'Gegeven: pompstand', value: `${rateMlPerHour} ml/uur` },
        { label: 'Formule', value: 'volume ÷ pompstand' },
        { label: 'Invullen', value: `${volumeMl} ÷ ${rateMlPerHour}` },
        { label: 'Resultaat (decimaal)', value: `${this._round(timeHours, 4)} uur` },
        { label: 'Omrekenen', value: `${wholeHours} uur en ${minutes} minuten` },
      ],
      exactResult: timeHours,
      roundedResult: timeHours,
      displayResult: displayTime,
      unit: '',
      isRounded: false,
      hours: wholeHours,
      minutes,
      verify: {
        formula: `${rateMlPerHour} ml/uur × ${this._formatNum(timeHours)} uur = ${volumeMl} ml`,
        ok: true,
        text: `${rateMlPerHour} × ${this._round(timeHours, 4)} = ${this._round(rateMlPerHour * timeHours, 1)} ml`,
      },
      warnings: [],
    };
  },

  // 3. Eindtijd infuus
  calculateEndTime({ startTime, volumeMl, rateMlPerHour }) {
    const timeHours = volumeMl / rateMlPerHour;
    const [startH, startM] = startTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const durationMinutes = Math.round(timeHours * 60);
    const totalMinutes = startMinutes + durationMinutes;
    const endMinutes = totalMinutes % (24 * 60);
    const crossesMidnight = totalMinutes >= 24 * 60;
    const endH = Math.floor(endMinutes / 60);
    const endM = endMinutes % 60;
    const endTime = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
    const durH = Math.floor(durationMinutes / 60);
    const durM = durationMinutes % 60;
    const durDisplay = durM > 0 ? `${durH} uur ${durM} min` : `${durH} uur`;
    return {
      type: 'eindtijd',
      inputs: { startTime, volumeMl, rateMlPerHour },
      formula: 'eindtijd = starttijd + (volume ÷ pompstand)',
      steps: [
        { label: 'Starttijd', value: startTime },
        { label: 'Volume', value: `${volumeMl} ml` },
        { label: 'Pompstand', value: `${rateMlPerHour} ml/uur` },
        { label: 'Toedieningsduur', value: durDisplay },
        { label: 'Berekening', value: `${startTime} + ${durDisplay}` },
        { label: 'Eindtijd', value: endTime + (crossesMidnight ? ' (volgende dag)' : '') },
      ],
      exactResult: endTime,
      roundedResult: endTime,
      displayResult: endTime,
      unit: '',
      duration: durDisplay,
      crossesMidnight,
      warnings: crossesMidnight ? ['⚠️ Het infuus loopt door middernacht. Eindtijd is de volgende dag.'] : [],
    };
  },

  // 4. Druppelsnelheid (volume + tijd + druppelfactor)
  calculateDropRate({ volumeMl, timeMinutes, dropFactor }) {
    const totalDrops = volumeMl * dropFactor;
    const drops = totalDrops / timeMinutes;
    const rounded = Math.round(drops);
    const isRounded = drops !== rounded;
    return {
      type: 'druppelsnelheid',
      inputs: { volumeMl, timeMinutes, dropFactor },
      formula: 'druppels/min = volume × druppelfactor ÷ tijd (min)',
      steps: [
        { label: 'Gegeven: volume', value: `${volumeMl} ml` },
        { label: 'Gegeven: tijd', value: `${timeMinutes} minuten` },
        { label: 'Druppelfactor', value: `${dropFactor} druppels/ml` },
        { label: 'Stap 1: totaal druppels', value: `${volumeMl} × ${dropFactor} = ${totalDrops} druppels` },
        { label: 'Stap 2: per minuut', value: `${totalDrops} ÷ ${timeMinutes}` },
        { label: 'Exact', value: `${this._round(drops, 2)} druppels/min` },
        ...(isRounded ? [{ label: 'Afgerond', value: `${rounded} druppels/min` }] : []),
      ],
      exactResult: drops,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'druppels/min',
      isRounded,
      warnings: [],
    };
  },

  // 4b. ml/uur → druppels/min
  calculateDropsFromMlPerHour({ mlPerHour, dropFactor }) {
    const drops = (mlPerHour * dropFactor) / 60;
    const rounded = Math.round(drops);
    return {
      type: 'druppels-van-ml',
      inputs: { mlPerHour, dropFactor },
      formula: 'druppels/min = (ml/uur × druppelfactor) ÷ 60',
      steps: [
        { label: 'Pompstand', value: `${mlPerHour} ml/uur` },
        { label: 'Druppelfactor', value: `${dropFactor} druppels/ml` },
        { label: 'Invullen', value: `(${mlPerHour} × ${dropFactor}) ÷ 60` },
        { label: 'Berekening', value: `${mlPerHour * dropFactor} ÷ 60` },
        { label: 'Resultaat', value: `${this._round(drops, 2)} druppels/min` },
        { label: 'Afgerond', value: `${rounded} druppels/min` },
      ],
      exactResult: drops,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'druppels/min',
      isRounded: drops !== rounded,
      warnings: [],
    };
  },

  // 4c. druppels/min → ml/uur
  calculateMlPerHourFromDrops({ dropsPerMin, dropFactor }) {
    const mlPerHour = (dropsPerMin * 60) / dropFactor;
    const rounded = Math.round(mlPerHour);
    return {
      type: 'ml-van-druppels',
      inputs: { dropsPerMin, dropFactor },
      formula: 'ml/uur = (druppels/min × 60) ÷ druppelfactor',
      steps: [
        { label: 'Druppelsnelheid', value: `${dropsPerMin} druppels/min` },
        { label: 'Druppelfactor', value: `${dropFactor} druppels/ml` },
        { label: 'Invullen', value: `(${dropsPerMin} × 60) ÷ ${dropFactor}` },
        { label: 'Berekening', value: `${dropsPerMin * 60} ÷ ${dropFactor}` },
        { label: 'Resultaat', value: `${this._round(mlPerHour, 1)} ml/uur` },
        { label: 'Afgerond', value: `${rounded} ml/uur` },
      ],
      exactResult: mlPerHour,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'ml/uur',
      isRounded: mlPerHour !== rounded,
      warnings: [],
    };
  },

  // 5. Tabletberekening
  calculateTablets({ prescribedMg, availableMg, tabletsPerUnit = 1 }) {
    const tablets = (prescribedMg / availableMg) * tabletsPerUnit;
    const rounded = this._round(tablets, 2);
    return {
      type: 'tabletten',
      inputs: { prescribedMg, availableMg, tabletsPerUnit },
      formula: 'aantal = (voorgeschreven ÷ beschikbaar) × hoeveelheid',
      steps: [
        { label: 'Voorgeschreven', value: `${prescribedMg} mg` },
        { label: 'Beschikbaar per tablet', value: `${availableMg} mg` },
        { label: 'Formule', value: `(${prescribedMg} ÷ ${availableMg}) × ${tabletsPerUnit}` },
        { label: 'Resultaat', value: `${rounded} tablet(ten)` },
      ],
      exactResult: tablets,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'tablet(ten)',
      isRounded: tablets !== rounded,
      warnings: rounded % 0.5 !== 0 ? ['⚠️ Het aantal tabletten is geen heel of half tablet. Controleer het voorschrift.'] : [],
    };
  },

  // 6. Vloeibare medicatie
  calculateLiquidMed({ prescribedMg, stockMg, stockMl }) {
    const ml = (prescribedMg / stockMg) * stockMl;
    const rounded = this._round(ml, 1);
    return {
      type: 'vloeibare-medicatie',
      inputs: { prescribedMg, stockMg, stockMl },
      formula: 'volume (ml) = (voorgeschreven ÷ beschikbaar) × volume stock',
      steps: [
        { label: 'Voorgeschreven', value: `${prescribedMg} mg` },
        { label: 'Beschikbare sterkte', value: `${stockMg} mg per ${stockMl} ml` },
        { label: 'Formule', value: `(${prescribedMg} ÷ ${stockMg}) × ${stockMl}` },
        { label: 'Tussenstap', value: `${this._round(prescribedMg / stockMg, 4)} × ${stockMl}` },
        { label: 'Resultaat', value: `${rounded} ml` },
      ],
      exactResult: ml,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'ml',
      isRounded: ml !== rounded,
      warnings: rounded > 20 ? ['⚠️ Controleer het volume. Dit is een grote hoeveelheid voor een enkelvoudige toediening.'] : [],
    };
  },

  // 7. mg/ml berekening
  calculateVolumeFromConcentration({ doseMg, concentrationMgMl }) {
    const ml = doseMg / concentrationMgMl;
    const rounded = this._round(ml, 2);
    return {
      type: 'mg-per-ml',
      inputs: { doseMg, concentrationMgMl },
      formula: 'volume (ml) = dosis (mg) ÷ concentratie (mg/ml)',
      steps: [
        { label: 'Voorgeschreven dosis', value: `${doseMg} mg` },
        { label: 'Concentratie ampul', value: `${concentrationMgMl} mg/ml` },
        { label: 'Invullen', value: `${doseMg} ÷ ${concentrationMgMl}` },
        { label: 'Resultaat', value: `${rounded} ml` },
      ],
      exactResult: ml,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'ml',
      isRounded: ml !== rounded,
      warnings: [],
    };
  },

  // 8. mg/kg berekening
  calculateDosePerKg({ weightKg, dosePerKg, unit = 'mg' }) {
    const totalDose = weightKg * dosePerKg;
    const rounded = this._round(totalDose, 1);
    return {
      type: 'mg-per-kg',
      inputs: { weightKg, dosePerKg, unit },
      formula: `totale dosis = gewicht (kg) × dosis per kg`,
      steps: [
        { label: 'Gewicht patiënt', value: `${weightKg} kg` },
        { label: `Voorgeschreven dosis`, value: `${dosePerKg} ${unit}/kg` },
        { label: 'Formule', value: `${weightKg} × ${dosePerKg}` },
        { label: 'Resultaat', value: `${rounded} ${unit}` },
      ],
      exactResult: totalDose,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit,
      isRounded: totalDose !== rounded,
      warnings: [],
    };
  },

  // 9. mg/kg/dag
  calculateDosePerKgPerDay({ weightKg, dosePerKgDay, timesPerDay, unit = 'mg' }) {
    const dailyDose = weightKg * dosePerKgDay;
    const dosePerGift = dailyDose / timesPerDay;
    return {
      type: 'mg-per-kg-dag',
      inputs: { weightKg, dosePerKgDay, timesPerDay, unit },
      formula: 'dagdosis = gewicht × dosis/kg/dag | per gift = dagdosis ÷ giften',
      steps: [
        { label: 'Gewicht patiënt', value: `${weightKg} kg` },
        { label: 'Voorgeschreven', value: `${dosePerKgDay} ${unit}/kg/dag` },
        { label: 'Stap 1: dagdosis', value: `${weightKg} × ${dosePerKgDay} = ${this._round(dailyDose, 1)} ${unit}/dag` },
        { label: 'Frequentie', value: `${timesPerDay}× per dag` },
        { label: 'Stap 2: per gift', value: `${this._round(dailyDose, 1)} ÷ ${timesPerDay} = ${this._round(dosePerGift, 1)} ${unit}` },
      ],
      dailyDose: { value: this._round(dailyDose, 1), unit: `${unit}/dag` },
      dosePerGift: { value: this._round(dosePerGift, 1), unit: `${unit} per gift` },
      displayResult: `${this._round(dosePerGift, 1)}`,
      unit: `${unit} per gift`,
      warnings: [],
    };
  },

  // 10. Verdunning C1V1 = C2V2
  calculateDilution({ c1, v1, c2, v2 }) {
    let unknown, result, formula, diluent;
    if (c1 === null) {
      result = (c2 * v2) / v1;
      unknown = 'C1';
      formula = 'C1 = (C2 × V2) ÷ V1';
    } else if (v1 === null) {
      result = (c2 * v2) / c1;
      unknown = 'V1';
      formula = 'V1 = (C2 × V2) ÷ C1';
      if (v2 !== null) diluent = this._round(v2 - result, 2);
    } else if (c2 === null) {
      result = (c1 * v1) / v2;
      unknown = 'C2';
      formula = 'C2 = (C1 × V1) ÷ V2';
    } else if (v2 === null) {
      result = (c1 * v1) / c2;
      unknown = 'V2';
      formula = 'V2 = (C1 × V1) ÷ C2';
    }
    const rounded = this._round(result, 3);
    const unit = unknown.startsWith('C') ? 'mg/ml' : 'ml';
    const steps = [
      { label: 'Gegeven', value: `C1=${c1 ?? '?'} mg/ml, V1=${v1 ?? '?'} ml, C2=${c2 ?? '?'} mg/ml, V2=${v2 ?? '?'} ml` },
      { label: 'Formule', value: 'C1 × V1 = C2 × V2' },
      { label: 'Oplossing', value: formula },
      { label: 'Resultaat', value: `${rounded} ${unit}` },
      ...(diluent !== undefined && diluent >= 0 ? [{ label: 'Verdunningsvloeistof toevoegen', value: `${diluent} ml verdunningsvloeistof` }] : []),
    ];
    return {
      type: 'verdunning',
      inputs: { c1, v1, c2, v2 },
      formula: 'C1 × V1 = C2 × V2',
      steps,
      unknown,
      exactResult: result,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit,
      diluent,
      warnings: [],
    };
  },

  // 11. Eenhedenconverter gewicht
  convertWeight({ value, from, to }) {
    const toMg = { ng: 0.000001, µg: 0.001, mg: 1, g: 1000, kg: 1000000 };
    const mg = value * toMg[from];
    const result = mg / toMg[to];
    const rounded = this._round(result, 6);
    const warns = [];
    if ((from === 'mg' && to === 'µg') || (from === 'µg' && to === 'mg')) {
      warns.push('⚠️ Let op: converteren tussen mg en µg. Een factor 1000 verschil. Controleer goed.');
    }
    return {
      type: 'gewicht-converter',
      inputs: { value, from, to },
      formula: `${value} ${from} = ? ${to}`,
      steps: [
        { label: 'Invoer', value: `${value} ${from}` },
        { label: 'Omrekenen naar mg', value: `${value} × ${toMg[from]} = ${mg} mg` },
        { label: 'Omrekenen naar ${to}', value: `${mg} ÷ ${toMg[to]} = ${rounded} ${to}` },
      ],
      exactResult: result,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: to,
      warnings: warns,
    };
  },

  // 11b. Eenhedenconverter volume
  convertVolume({ value, from, to }) {
    const toMl = { µl: 0.001, ml: 1, dl: 100, L: 1000 };
    const ml = value * toMl[from];
    const result = ml / toMl[to];
    const rounded = this._round(result, 4);
    return {
      type: 'volume-converter',
      inputs: { value, from, to },
      formula: `${value} ${from} = ? ${to}`,
      steps: [
        { label: 'Invoer', value: `${value} ${from}` },
        { label: 'Resultaat', value: `${rounded} ${to}` },
      ],
      exactResult: result,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: to,
      warnings: [],
    };
  },

  // 11c. Tijdconverter
  convertTime({ value, from, to }) {
    const toSec = { seconden: 1, minuten: 60, uren: 3600, dagen: 86400 };
    const sec = value * toSec[from];
    const result = sec / toSec[to];
    const rounded = this._round(result, 4);
    return {
      type: 'tijd-converter',
      inputs: { value, from, to },
      steps: [
        { label: 'Invoer', value: `${value} ${from}` },
        { label: 'Resultaat', value: `${rounded} ${to}` },
      ],
      exactResult: result,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: to,
      warnings: [],
    };
  },

  // 12. Uur + minuten → decimaal uur
  convertHoursMinutesToDecimal({ hours, minutes }) {
    const decimal = hours + minutes / 60;
    return {
      type: 'uur-min-decimaal',
      steps: [
        { label: 'Invoer', value: `${hours} uur ${minutes} min` },
        { label: 'Formule', value: `${hours} + (${minutes} ÷ 60)` },
        { label: 'Resultaat', value: `${this._round(decimal, 4)} uur` },
      ],
      exactResult: decimal,
      roundedResult: this._round(decimal, 4),
      displayResult: `${this._round(decimal, 4)}`,
      unit: 'uur',
      warnings: [],
    };
  },

  // 13. Vochtbalans
  calculateFluidBalance({ intake, output }) {
    const totalIntake = Object.values(intake).reduce((s, v) => s + (parseFloat(v) || 0), 0);
    const totalOutput = Object.values(output).reduce((s, v) => s + (parseFloat(v) || 0), 0);
    const balance = totalIntake - totalOutput;
    return {
      type: 'vochtbalans',
      totalIntake,
      totalOutput,
      balance,
      isPositive: balance >= 0,
      displayResult: `${balance >= 0 ? '+' : ''}${Math.round(balance)}`,
      unit: 'ml',
      steps: [
        { label: 'Totale intake', value: `${Math.round(totalIntake)} ml` },
        { label: 'Totale output', value: `${Math.round(totalOutput)} ml` },
        { label: 'Balans (intake − output)', value: `${balance >= 0 ? '+' : ''}${Math.round(balance)} ml` },
      ],
      warnings: Math.abs(balance) > 1500 ? ['⚠️ Grote vochtbalans. Controleer met het klinische beeld en overleg met de arts.'] : [],
    };
  },

  // 14. Urineproductie ml/kg/uur
  calculateUrineOutput({ volumeMl, weightKg, timeHours }) {
    const output = volumeMl / weightKg / timeHours;
    const rounded = this._round(output, 2);
    return {
      type: 'urineproductie',
      inputs: { volumeMl, weightKg, timeHours },
      formula: 'ml/kg/uur = volume ÷ gewicht ÷ tijd',
      steps: [
        { label: 'Urinevolume', value: `${volumeMl} ml` },
        { label: 'Gewicht patiënt', value: `${weightKg} kg` },
        { label: 'Tijd', value: `${timeHours} uur` },
        { label: 'Stap 1', value: `${volumeMl} ÷ ${weightKg} = ${this._round(volumeMl / weightKg, 2)} ml/kg` },
        { label: 'Stap 2', value: `${this._round(volumeMl / weightKg, 2)} ÷ ${timeHours} = ${rounded} ml/kg/uur` },
      ],
      exactResult: output,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'ml/kg/uur',
      warnings: ['ℹ️ Deze app rekent alleen. Klinische interpretatie vereist professionele beoordeling.'],
    };
  },

  // 15. BMI
  calculateBMI({ weightKg, heightM }) {
    const bmi = weightKg / (heightM * heightM);
    const rounded = this._round(bmi, 1);
    const cat = bmi < 18.5 ? 'Ondergewicht' : bmi < 25 ? 'Normaal gewicht' : bmi < 30 ? 'Overgewicht' : 'Obesitas';
    return {
      type: 'bmi',
      inputs: { weightKg, heightM },
      formula: 'BMI = gewicht (kg) ÷ lengte² (m²)',
      steps: [
        { label: 'Gewicht', value: `${weightKg} kg` },
        { label: 'Lengte', value: `${heightM} m` },
        { label: 'Lengte kwadraat', value: `${heightM}² = ${this._round(heightM * heightM, 4)} m²` },
        { label: 'BMI', value: `${weightKg} ÷ ${this._round(heightM * heightM, 4)} = ${rounded}` },
        { label: 'Categorie', value: cat },
      ],
      exactResult: bmi,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: '',
      category: cat,
      warnings: ['ℹ️ BMI is een algemene maat. Het vervangt geen klinische beoordeling.'],
    };
  },

  // 16. BSA Mosteller
  calculateBSA({ weightKg, heightCm }) {
    const bsa = Math.sqrt((heightCm * weightKg) / 3600);
    const rounded = this._round(bsa, 2);
    return {
      type: 'bsa',
      inputs: { weightKg, heightCm },
      formula: 'BSA = √((lengte cm × gewicht kg) ÷ 3600)  [Mosteller]',
      steps: [
        { label: 'Gewicht', value: `${weightKg} kg` },
        { label: 'Lengte', value: `${heightCm} cm` },
        { label: 'Stap 1', value: `${heightCm} × ${weightKg} = ${heightCm * weightKg}` },
        { label: 'Stap 2', value: `${heightCm * weightKg} ÷ 3600 = ${this._round((heightCm * weightKg) / 3600, 4)}` },
        { label: 'Stap 3: wortel', value: `√${this._round((heightCm * weightKg) / 3600, 4)} = ${rounded} m²` },
      ],
      exactResult: bsa,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'm²',
      warnings: ['ℹ️ Gebruikte formule: Mosteller. Controleer welke formule het geldende protocol vereist.'],
    };
  },

  // Kalium deficit
  calculateKaliumDeficit({ actualK, targetK = 4.0, weightKg }) {
    const deficit = this._round((targetK - actualK) * 0.3 * weightKg, 1);
    const warnings = [];
    if (actualK >= 3.5) {
      warnings.push('ℹ️ Kalium valt binnen de normaalwaarden (3,5–5,0 mmol/L). Overleg met de arts of suppletie nodig is.');
    }
    if (actualK <= 2.5) {
      warnings.push('🚨 Ernstige hypokaliëmie (≤2,5 mmol/L). Urgente behandeling vereist — raadpleeg direct de arts.');
    }
    if (deficit <= 0) {
      warnings.push('⚠️ Berekend tekort is nul of negatief — geen KCl-suppletie nodig. Controleer de ingevoerde waarden.');
    } else {
      warnings.push('⚠️ Max. infusiesnelheid: 20 mmol/uur perifeer, 40 mmol/uur centraal (met cardiale monitoring). Nooit onverdund KCl IV toedienen.');
    }
    return {
      type: 'kalium-deficit',
      inputs: { actualK, targetK, weightKg },
      formula: 'Tekort (mmol) = (streef − gemeten) × 0,3 × gewicht (kg)',
      steps: [
        { label: 'Gemeten kalium', value: `${actualK} mmol/L` },
        { label: 'Streefwaarde', value: `${targetK} mmol/L` },
        { label: 'Gewicht patiënt', value: `${weightKg} kg` },
        { label: 'Verschil', value: `${targetK} − ${actualK} = ${this._round(targetK - actualK, 2)} mmol/L` },
        { label: 'Formule', value: `${this._round(targetK - actualK, 2)} × 0,3 × ${weightKg}` },
        { label: 'Kalium tekort', value: `${deficit > 0 ? deficit : 0} mmol` },
      ],
      exactResult: (targetK - actualK) * 0.3 * weightKg,
      roundedResult: Math.max(0, deficit),
      displayResult: `${Math.max(0, deficit)}`,
      unit: 'mmol',
      isRounded: false,
      warnings,
    };
  },

  // Kalium infuus dosering (uit voorbereid zakje)
  calculateKaliumInfuus({ prescribedMmol, bagMmol, bagMl }) {
    const volume = (prescribedMmol / bagMmol) * bagMl;
    const rounded = this._round(volume, 1);
    const rateWarning = `⚠️ Max. infusiesnelheid: 20 mmol/uur perifeer, 40 mmol/uur centraal. Nooit onverdund KCl IV toedienen.`;
    const volumeWarning = rounded > bagMl
      ? `⚠️ Berekend volume (${rounded} ml) is groter dan de zak (${bagMl} ml). Controleer of meerdere zakken nodig zijn.`
      : null;
    const warnings = [rateWarning];
    if (volumeWarning) warnings.push(volumeWarning);
    return {
      type: 'kalium-infuus',
      inputs: { prescribedMmol, bagMmol, bagMl },
      formula: 'volume (ml) = (voorgeschreven mmol ÷ mmol in zak) × ml in zak',
      steps: [
        { label: 'Voorgeschreven dosis', value: `${prescribedMmol} mmol K⁺` },
        { label: 'Concentratie infuuszak', value: `${bagMmol} mmol in ${bagMl} ml` },
        { label: 'Concentratie per ml', value: `${this._round(bagMmol / bagMl, 3)} mmol/ml` },
        { label: 'Formule', value: `(${prescribedMmol} ÷ ${bagMmol}) × ${bagMl}` },
        { label: 'Toe te dienen volume', value: `${rounded} ml` },
      ],
      exactResult: volume,
      roundedResult: rounded,
      displayResult: `${rounded}`,
      unit: 'ml',
      isRounded: volume !== rounded,
      warnings,
    };
  },

  // Max dosis controle
  checkMaxDose({ calculatedDose, maxDose, unit = 'mg' }) {
    const exceeded = calculatedDose > maxDose;
    return {
      calculatedDose,
      maxDose,
      unit,
      exceeded,
      message: exceeded
        ? `⚠️ De berekende dosis (${calculatedDose} ${unit}) overschrijdt de ingevoerde maximale dosis (${maxDose} ${unit}). Raadpleeg het voorschrift en lokaal protocol.`
        : `✅ De berekende dosis (${calculatedDose} ${unit}) valt binnen de ingevoerde maximale dosis (${maxDose} ${unit}).`,
    };
  },
};
