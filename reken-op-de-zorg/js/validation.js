'use strict';

const Validation = {
  parseNL(str) {
    if (str === null || str === undefined || str === '') return NaN;
    return parseFloat(String(str).replace(',', '.'));
  },

  isPositive(v) { return typeof v === 'number' && isFinite(v) && v > 0; },
  isNonNegative(v) { return typeof v === 'number' && isFinite(v) && v >= 0; },

  required(value, label) {
    const v = this.parseNL(value);
    if (isNaN(v)) return `Vul ${label} in.`;
    return null;
  },

  positive(value, label) {
    const v = this.parseNL(value);
    if (isNaN(v)) return `Vul ${label} in.`;
    if (v <= 0) return `${label} moet groter zijn dan 0.`;
    return null;
  },

  nonNegative(value, label) {
    const v = this.parseNL(value);
    if (isNaN(v)) return `Vul ${label} in.`;
    if (v < 0) return `${label} kan niet negatief zijn.`;
    return null;
  },

  time(value) {
    if (!value || !value.match(/^\d{1,2}:\d{2}$/)) return 'Voer een geldige tijd in (bijv. 14:30).';
    const [h, m] = value.split(':').map(Number);
    if (h < 0 || h > 23) return 'Uren moeten tussen 0 en 23 liggen.';
    if (m < 0 || m > 59) return 'Minuten moeten tussen 0 en 59 liggen.';
    return null;
  },

  validatePumpRate({ volume, time }) {
    const errors = {};
    const err1 = this.positive(volume, 'het volume');
    if (err1) errors.volume = err1;
    const err2 = this.positive(time, 'de tijd');
    if (err2) errors.time = err2;
    return errors;
  },

  validateInfusionTime({ volume, rate }) {
    const errors = {};
    const e1 = this.positive(volume, 'het volume');
    if (e1) errors.volume = e1;
    const e2 = this.positive(rate, 'de pompstand');
    if (e2) errors.rate = e2;
    return errors;
  },

  validateEndTime({ startTime, volume, rate }) {
    const errors = {};
    const et = this.time(startTime);
    if (et) errors.startTime = et;
    const e1 = this.positive(volume, 'het volume');
    if (e1) errors.volume = e1;
    const e2 = this.positive(rate, 'de pompstand');
    if (e2) errors.rate = e2;
    return errors;
  },

  validateDropRate({ volume, time, dropFactor }) {
    const errors = {};
    const e1 = this.positive(volume, 'het volume');
    if (e1) errors.volume = e1;
    const e2 = this.positive(time, 'de tijd');
    if (e2) errors.time = e2;
    if (!dropFactor) errors.dropFactor = 'Kies een druppelfactor.';
    return errors;
  },

  validateTablets({ prescribed, available }) {
    const errors = {};
    const e1 = this.positive(prescribed, 'de voorgeschreven dosis');
    if (e1) errors.prescribed = e1;
    const e2 = this.positive(available, 'de beschikbare dosis');
    if (e2) errors.available = e2;
    return errors;
  },

  validateLiquidMed({ prescribed, stockMg, stockMl }) {
    const errors = {};
    const e1 = this.positive(prescribed, 'de voorgeschreven dosis');
    if (e1) errors.prescribed = e1;
    const e2 = this.positive(stockMg, 'de hoeveelheid mg in de stock');
    if (e2) errors.stockMg = e2;
    const e3 = this.positive(stockMl, 'het volume van de stock');
    if (e3) errors.stockMl = e3;
    return errors;
  },

  validateDosePerKg({ weight, dose }) {
    const errors = {};
    const e1 = this.positive(weight, 'het gewicht');
    if (e1) errors.weight = e1;
    const e2 = this.positive(dose, 'de dosis per kg');
    if (e2) errors.dose = e2;
    return errors;
  },

  validateDilution({ c1, v1, c2, v2 }) {
    const nullCount = [c1, v1, c2, v2].filter(v => v === null || v === '').length;
    if (nullCount !== 1) return { general: 'Laat precies één veld leeg (de onbekende waarde).' };
    const errors = {};
    const vals = { c1, v1, c2, v2 };
    for (const [key, val] of Object.entries(vals)) {
      if (val !== null && val !== '') {
        const e = this.positive(val, key.toUpperCase());
        if (e) errors[key] = e;
      }
    }
    return errors;
  },

  validateFluidBalance(items) {
    return {};
  },

  validateUrineOutput({ volume, weight, time }) {
    const errors = {};
    const e1 = this.positive(volume, 'het urinevolume');
    if (e1) errors.volume = e1;
    const e2 = this.positive(weight, 'het gewicht');
    if (e2) errors.weight = e2;
    const e3 = this.positive(time, 'de tijd');
    if (e3) errors.time = e3;
    return errors;
  },

  validateBMI({ weight, height }) {
    const errors = {};
    const e1 = this.positive(weight, 'het gewicht');
    if (e1) errors.weight = e1;
    const e2 = this.positive(height, 'de lengte');
    if (e2) errors.height = e2;
    const hVal = this.parseNL(height);
    if (!isNaN(hVal) && hVal > 3) errors.height = 'Voer de lengte in meters in (bijv. 1,75).';
    return errors;
  },

  validateBSA({ weight, height }) {
    const errors = {};
    const e1 = this.positive(weight, 'het gewicht');
    if (e1) errors.weight = e1;
    const e2 = this.positive(height, 'de lengte in cm');
    if (e2) errors.height = e2;
    const hVal = this.parseNL(height);
    if (!isNaN(hVal) && hVal < 50) errors.height = 'Voer de lengte in centimeters in (bijv. 175).';
    return errors;
  },

  validateKaliumDeficit({ actualK, targetK, weightKg }) {
    const errors = {};
    const v1 = this.parseNL(actualK);
    if (isNaN(v1)) errors.actualK = 'Vul de gemeten kaliumwaarde in.';
    else if (v1 < 0 || v1 > 10) errors.actualK = 'Voer een realistische kaliumwaarde in (0–10 mmol/L).';
    const v2 = this.parseNL(targetK);
    if (isNaN(v2) || v2 <= 0) errors.targetK = 'Vul een geldige streefwaarde in.';
    const e3 = this.positive(weightKg, 'het gewicht');
    if (e3) errors.weightKg = e3;
    return errors;
  },

  hasErrors(errors) {
    return Object.keys(errors).length > 0;
  },
};
