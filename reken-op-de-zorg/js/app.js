'use strict';

/* =============================================
   ROUTER
   ============================================= */
const ALLOWED_VIEWS = new Set([
  'home','category','calc','exercises','formulas','favorites','profile','certificate','legal'
]);

const Router = {
  currentView: null,
  currentParams: {},

  navigate(view, params = {}) {
    // Whitelist: voorkomt open redirect via hash-manipulatie
    if (!ALLOWED_VIEWS.has(view)) { view = 'home'; }
    // Normaliseer string params naar object
    if (typeof params === 'string') params = { 0: params };
    // Sanitize params: alleen alfanumeriek + underscore (geen URL-injectie)
    const clean = {};
    Object.keys(params).forEach(k => {
      const v = String(params[k]);
      clean[k] = /^[\w-]{0,64}$/.test(v) ? v : '';
    });
    this.currentView = view;
    this.currentParams = clean;
    App.render();
    window.scrollTo(0, 0);
  },

  go(hash) {
    const [view, ...rest] = hash.replace('#', '').split('/');
    const params = {};
    rest.forEach((part, i) => { params[i] = part; });
    this.navigate(view || 'home', params);
  },
};

/* =============================================
   CALCULATOR CONFIG
   ============================================= */
const CALCS = {
  pompstand: {
    id: 'pompstand', icon: 'bi-droplet-fill', color: '#007AFF', title: 'Pompstand',
    subtitle: 'Volume + tijd → ml/uur',
    category: 'infuus',
    formulaId: 'pompstand',
  },
  toedieningsduur: {
    id: 'toedieningsduur', icon: 'bi-hourglass-split', color: '#007AFF', title: 'Toedieningsduur',
    subtitle: 'Volume + pompstand → duur',
    category: 'infuus',
    formulaId: 'toedieningsduur',
  },
  eindtijd: {
    id: 'eindtijd', icon: 'bi-clock-fill', color: '#007AFF', title: 'Eindtijd infuus',
    subtitle: 'Start + volume + pompstand → eindtijd',
    category: 'infuus',
    formulaId: 'eindtijd',
  },
  druppelsnelheid: {
    id: 'druppelsnelheid', icon: 'bi-stopwatch', color: '#007AFF', title: 'Druppelsnelheid',
    subtitle: 'Volume + tijd + druppelfactor → druppels/min',
    category: 'infuus',
    formulaId: 'druppelsnelheid',
  },
  druppels_conversie: {
    id: 'druppels_conversie', icon: 'bi-arrow-left-right', color: '#007AFF', title: 'Druppels ↔ ml/uur',
    subtitle: 'Omrekenen tussen druppels/min en ml/uur',
    category: 'infuus',
    formulaId: 'druppelsnelheid',
  },
  tabletten: {
    id: 'tabletten', icon: 'bi-capsule-pill', color: '#34C759', title: 'Tabletberekening',
    subtitle: 'Voorgeschreven dosis ÷ tablet sterkte',
    category: 'medicatie',
    formulaId: 'tabletten',
  },
  vloeibare_med: {
    id: 'vloeibare_med', icon: 'bi-eyedropper', color: '#34C759', title: 'Vloeibare medicatie',
    subtitle: 'Dosis uit suspensie of stroop berekenen',
    category: 'medicatie',
    formulaId: 'vloeibare-medicatie',
  },
  mg_per_ml: {
    id: 'mg_per_ml', icon: 'bi-droplet', color: '#34C759', title: 'mg/ml berekening',
    subtitle: 'Volume bij gegeven concentratie in mg/ml',
    category: 'medicatie',
    formulaId: 'mg-per-ml',
  },
  mg_per_kg: {
    id: 'mg_per_kg', icon: 'bi-person-fill', color: '#5856D6', title: 'Dosering mg/kg',
    subtitle: 'Gewichtsgebonden enkelvoudige dosis',
    category: 'dosering',
    formulaId: 'mg-per-kg',
  },
  mg_per_kg_dag: {
    id: 'mg_per_kg_dag', icon: 'bi-calendar-day', color: '#5856D6', title: 'Dosering mg/kg/dag',
    subtitle: 'Dagdosis en dosis per toediening',
    category: 'dosering',
    formulaId: 'mg-per-kg-dag',
  },
  verdunning: {
    id: 'verdunning', icon: 'bi-funnel-fill', color: '#FF9500', title: 'Verdunnen',
    subtitle: 'Bereken onbekende verdunningswaarde',
    category: 'verdunning',
    formulaId: 'verdunning',
  },
  eenheden: {
    id: 'eenheden', icon: 'bi-rulers', color: '#32ADE6', title: 'Eenheden omrekenen',
    subtitle: 'Gewicht, volume en tijdeenheden',
    category: 'eenheden',
    formulaId: 'eenheden-gewicht',
  },
  vochtbalans: {
    id: 'vochtbalans', icon: 'bi-water', color: '#30B0C7', title: 'Vochtbalans',
    subtitle: 'Intake − output berekenen',
    category: 'vocht',
    formulaId: 'vochtbalans',
  },
  urineproductie: {
    id: 'urineproductie', icon: 'bi-droplet-half', color: '#30B0C7', title: 'Urineproductie',
    subtitle: 'ml/kg/uur berekenen',
    category: 'vocht',
    formulaId: 'urineproductie',
  },
  bmi: {
    id: 'bmi', icon: 'bi-person', color: '#FF2D55', title: 'BMI',
    subtitle: 'Body Mass Index',
    category: 'lichaam',
    formulaId: 'bmi',
  },
  bsa: {
    id: 'bsa', icon: 'bi-person-bounding-box', color: '#FF2D55', title: 'BSA',
    subtitle: 'Lichaamsoppervlak (Mosteller)',
    category: 'lichaam',
    formulaId: 'bsa',
  },
  kalium_deficit: {
    id: 'kalium_deficit', icon: 'bi-heart-pulse-fill', color: '#5856D6', title: 'Kalium infuus',
    subtitle: 'Hoeveel ml uit een voorbereid kaliumzakje geven',
    category: 'dosering',
    formulaId: 'kalium',
  },
};

const CATEGORIES = [
  { id: 'infuus', icon: 'bi-droplet-fill', color: '#007AFF', label: 'Infuus & pompen', calcs: ['pompstand','toedieningsduur','eindtijd','druppelsnelheid','druppels_conversie'] },
  { id: 'medicatie', icon: 'bi-capsule-pill', color: '#34C759', label: 'Medicatie', calcs: ['tabletten','vloeibare_med','mg_per_ml'] },
  { id: 'dosering', icon: 'bi-calculator-fill', color: '#5856D6', label: 'Doseringen', calcs: ['mg_per_kg','mg_per_kg_dag','kalium_deficit'] },
  { id: 'verdunning', icon: 'bi-funnel-fill', color: '#FF9500', label: 'Verdunningen', calcs: ['verdunning'] },
  { id: 'eenheden', icon: 'bi-rulers', color: '#32ADE6', label: 'Eenheden', calcs: ['eenheden'] },
  { id: 'vocht', icon: 'bi-water', color: '#30B0C7', label: 'Vochtbalans', calcs: ['vochtbalans','urineproductie'] },
  { id: 'lichaam', icon: 'bi-person-fill', color: '#FF2D55', label: 'Lichaam & gewicht', calcs: ['bmi','bsa'] },
];


/* =============================================
   STATE
   ============================================= */
const State = {
  exerciseSession: null,
  lastResult: null,
  searchQuery: '',
  stepsVisible: false,
  verifyVisible: false,
  exerciseLevel: 2,
  exerciseCategory: null,
  formData: {},
};

/* =============================================
   VIEWS — renderfuncties
   ============================================= */

function getGreeting(naam) {
  const h = new Date().getHours();
  const time = h < 12 ? 'Goedemorgen' : h < 18 ? 'Goedemiddag' : 'Goedenavond';
  return naam ? `${time}, ${naam.split(' ')[0]}` : 'Reken op de zorg';
}

function renderHome() {
  const favs = Storage.getFavorites();
  const recent = Storage.getRecent();
  const profile = Storage.getProfile();

  return `
<div class="main-content view-enter">

  <div class="home-header">
    <div class="home-logo-wrap"><i class="bi bi-heart-pulse-fill"></i></div>
    <div>
      <div class="home-title">${getGreeting(profile.naam)}</div>
      <div class="home-sub">${profile.naam ? (profile.niveau === 'hbo' ? 'HBO Verpleegkunde' : 'MBO Verpleegkunde') : 'Zeker rekenen. Veilige zorg.'}</div>
    </div>
  </div>

  <div class="search-bar">
    <input type="search" id="searchInput" placeholder="Zoek een berekening..." value="${State.searchQuery}" autocomplete="off" />
  </div>

  <div id="searchResults" ${State.searchQuery ? '' : 'hidden'}></div>

  <div id="mainContent" ${State.searchQuery ? 'hidden' : ''}>

    ${(recent.length > 0 || favs.length > 0) ? `
    <div class="section-title">Snel starten</div>
    <div class="quick-strip">
      ${favs.slice(0, 3).map(id => {
        const c = CALCS[id];
        return c ? `<button class="quick-chip" onclick="Router.navigate('calc','${id}')"><i class="bi ${c.icon}"></i> ${c.title}</button>` : '';
      }).join('')}
      ${[...new Map(recent.map(r => [r.calcId, r])).values()].slice(0, 5).map(r => {
        const c = CALCS[r.calcId];
        if (!c || favs.includes(r.calcId)) return '';
        return `<button class="quick-chip" onclick="Router.navigate('calc','${r.calcId}')"><i class="bi ${c.icon}"></i> ${c.title}</button>`;
      }).join('')}
    </div>` : ''}

    ${CATEGORIES.map(cat => `
    <div class="section-title">${cat.label}</div>
    <div class="calc-list">
      ${cat.calcs.map(id => {
        const c = CALCS[id];
        if (!c) return '';
        return `<button class="calc-list-item" onclick="Router.navigate('calc','${id}')">
          <div class="item-icon" style="background:${c.color}"><i class="bi ${c.icon}"></i></div>
          <div class="item-info">
            <div class="item-name">${c.title}</div>
            <div class="item-sub">${c.subtitle}</div>
          </div>
          <i class="bi bi-chevron-right item-arrow"></i>
        </button>`;
      }).join('')}
    </div>`).join('')}

    <div class="section-title">Training & Referentie</div>
    <div class="calc-list">
      <button class="calc-list-item" onclick="Router.navigate('exercises')">
        <div class="item-icon" style="background:#34C759"><i class="bi bi-lightbulb-fill"></i></div>
        <div class="item-info">
          <div class="item-name">Oefeningen</div>
          <div class="item-sub">Oefen je rekenvaardigheden</div>
        </div>
        <i class="bi bi-chevron-right item-arrow"></i>
      </button>
      <button class="calc-list-item" onclick="Router.navigate('formulas')">
        <div class="item-icon" style="background:#FF9500"><i class="bi bi-book-fill"></i></div>
        <div class="item-info">
          <div class="item-name">Formules</div>
          <div class="item-sub">${Formulas.length} referentieformules</div>
        </div>
        <i class="bi bi-chevron-right item-arrow"></i>
      </button>
    </div>

    <div class="disclaimer">
      <i class="bi bi-shield-check-fill dis-icon"></i>
      <span>Voer geen patiëntgegevens in. Reken op de zorg is een rekenhulpmiddel — geen vervanging voor professionele beoordeling.</span>
    </div>
  </div>
</div>`;
}

function renderCategory(catId) {
  const cat = CATEGORIES.find(c => c.id === catId);
  if (!cat) return renderHome();
  return `
<div class="page-header">
  <button class="back-btn" onclick="Router.navigate('home')" aria-label="Terug"><i class="bi bi-chevron-left"></i></button>
  <h1><i class="bi ${cat.icon}"></i> ${cat.label}</h1>
</div>
<div class="main-content view-enter">
  <div class="calc-list">
    ${cat.calcs.map(id => {
      const c = CALCS[id];
      if (!c) return '';
      const isFav = Storage.isFavorite(id);
      return `<button class="calc-list-item" onclick="Router.navigate('calc','${id}')">
        <div class="item-icon" style="background:${c.color}"><i class="bi ${c.icon}"></i></div>
        <div class="item-info">
          <div class="item-name">${c.title}</div>
          <div class="item-sub">${c.subtitle}</div>
        </div>
        <button class="fav-star" onclick="event.stopPropagation(); toggleFav('${id}', this)" title="${isFav ? 'Verwijder uit favorieten' : 'Voeg toe aan favorieten'}">${isFav ? '<i class="bi bi-star-fill" style="color:#FFB800"></i>' : '<i class="bi bi-star"></i>'}</button>
        <i class="bi bi-chevron-right item-arrow"></i>
      </button>`;
    }).join('')}
  </div>
</div>`;
}

function renderCalc(calcId) {
  const calc = CALCS[calcId];
  if (!calc) return renderHome();
  const isFav = Storage.isFavorite(calcId);
  const cat = CATEGORIES.find(c => c.id === calc.category);

  return `
<div class="page-header">
  <button class="back-btn" onclick="Router.navigate('home')" aria-label="Terug"><i class="bi bi-chevron-left"></i></button>
  <h1>${calc.title}</h1>
  <button class="fav-star" id="headerFavBtn" onclick="toggleFav('${calcId}', this)" title="${isFav ? 'Verwijder uit favorieten' : 'Toevoegen aan favorieten'}" style="font-size:1.3rem;padding:4px 8px;background:none;border:none;color:var(--clr-primary)">${isFav ? '<i class="bi bi-star-fill" style="color:#FFB800"></i>' : '<i class="bi bi-star"></i>'}</button>
</div>
<div class="main-content view-enter">
  <div class="privacy-notice"><i class="bi bi-shield-check-fill"></i> Voer geen patiëntgegevens in.</div>
  ${renderCalcForm(calcId)}
</div>`;
}

function renderCalcForm(calcId) {
  const forms = {
    pompstand: renderPompstandForm,
    toedieningsduur: renderToedieningsduurForm,
    eindtijd: renderEindtijdForm,
    druppelsnelheid: renderDruppelsnelheidForm,
    druppels_conversie: renderDruppelsConversieForm,
    tabletten: renderTablettenForm,
    vloeibare_med: renderVloeibareMedForm,
    mg_per_ml: renderMgPerMlForm,
    mg_per_kg: renderMgPerKgForm,
    mg_per_kg_dag: renderMgPerKgDagForm,
    verdunning: renderVerdunningForm,
    eenheden: renderEenhedenForm,
    vochtbalans: renderVochtbalansForm,
    urineproductie: renderUrineproductieForm,
    bmi: renderBmiForm,
    bsa: renderBsaForm,
    kalium_deficit: renderKaliumDeficitForm,
  };
  return (forms[calcId] || (() => '<p>Berekening niet gevonden.</p>'))();
}

/* ---- FORM BUILDERS ---- */

function renderPompstandForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Volume</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="volume" placeholder="bijv. 500" min="0" step="any">
        <span class="unit-label">ml</span>
      </div>
      <div class="field-error" id="err-volume" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Toedieningsduur</label>
      <div class="time-input-group">
        <input class="form-input" type="number" id="uren" placeholder="uur" min="0" step="1">
        <span class="time-sep">uur</span>
        <input class="form-input" type="number" id="minuten" placeholder="min" min="0" max="59" step="1">
        <span class="time-sep">min</span>
      </div>
      <div class="field-error" id="err-time" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcPompstand()"><i class="bi bi-calculator-fill"></i> Bereken pompstand</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderToedieningsduurForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Volume</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="volume" placeholder="bijv. 500" min="0" step="any">
        <span class="unit-label">ml</span>
      </div>
      <div class="field-error" id="err-volume" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Pompstand</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="rate" placeholder="bijv. 125" min="0" step="any">
        <span class="unit-label">ml/uur</span>
      </div>
      <div class="field-error" id="err-rate" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcToedieningsduur()"><i class="bi bi-calculator-fill"></i> Bereken duur</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderEindtijdForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Starttijd</label>
      <input class="form-input" type="time" id="startTime" value="12:00">
      <div class="field-error" id="err-startTime" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Volume</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="volume" placeholder="bijv. 500" min="0" step="any">
        <span class="unit-label">ml</span>
      </div>
      <div class="field-error" id="err-volume" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Pompstand</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="rate" placeholder="bijv. 125" min="0" step="any">
        <span class="unit-label">ml/uur</span>
      </div>
      <div class="field-error" id="err-rate" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcEindtijd()"><i class="bi bi-calculator-fill"></i> Bereken eindtijd</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderDruppelsnelheidForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Volume</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="volume" placeholder="bijv. 500" min="0" step="any">
        <span class="unit-label">ml</span>
      </div>
      <div class="field-error" id="err-volume" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Toedieningsduur</label>
      <div class="time-input-group">
        <input class="form-input" type="number" id="uren" placeholder="uur" min="0" step="1">
        <span class="time-sep">uur</span>
        <input class="form-input" type="number" id="minuten" placeholder="min" min="0" max="59" step="1">
        <span class="time-sep">min</span>
      </div>
      <div class="field-error" id="err-time" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Druppelfactor</label>
      <select class="form-select" id="dropFactor">
        <option value="">— Kies druppelfactor —</option>
        <option value="10">10 druppels/ml (macrodruppel)</option>
        <option value="15">15 druppels/ml</option>
        <option value="20">20 druppels/ml (standaard)</option>
        <option value="60">60 druppels/ml (microdruppel)</option>
      </select>
      <div class="field-error" id="err-dropFactor" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcDruppelsnelheid()"><i class="bi bi-calculator-fill"></i> Bereken druppelsnelheid</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderDruppelsConversieForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="tabs">
      <button class="tab-btn active" id="tab-ml" onclick="switchTab('ml')">ml/uur → druppels</button>
      <button class="tab-btn" id="tab-drops" onclick="switchTab('drops')">Druppels → ml/uur</button>
    </div>
    <div id="tab-content-ml">
      <div class="form-group">
        <label class="form-label">Pompstand</label>
        <div class="form-input-row">
          <input class="form-input" type="number" id="mlPerHour" placeholder="bijv. 125" min="0" step="any">
          <span class="unit-label">ml/uur</span>
        </div>
      </div>
    </div>
    <div id="tab-content-drops" hidden>
      <div class="form-group">
        <label class="form-label">Druppelsnelheid</label>
        <div class="form-input-row">
          <input class="form-input" type="number" id="dropsPerMin" placeholder="bijv. 42" min="0" step="any">
          <span class="unit-label">druppels/min</span>
        </div>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Druppelfactor</label>
      <select class="form-select" id="dropFactor">
        <option value="">— Kies druppelfactor —</option>
        <option value="10">10 druppels/ml</option>
        <option value="15">15 druppels/ml</option>
        <option value="20">20 druppels/ml (standaard)</option>
        <option value="60">60 druppels/ml (microdruppel)</option>
      </select>
    </div>
    <button class="calc-btn" onclick="calcDruppelsConversie()"><i class="bi bi-calculator-fill"></i> Bereken</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderTablettenForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Voorgeschreven dosis</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="prescribed" placeholder="bijv. 500" min="0" step="any">
        <select class="form-select" id="prescribedUnit" style="width:90px;padding:13px 8px">
          <option>mg</option><option>µg</option><option>g</option>
        </select>
      </div>
      <div class="field-error" id="err-prescribed" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Sterkte per tablet</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="available" placeholder="bijv. 250" min="0" step="any">
        <select class="form-select" id="availableUnit" style="width:90px;padding:13px 8px">
          <option>mg</option><option>µg</option><option>g</option>
        </select>
      </div>
      <div class="field-error" id="err-available" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcTabletten()"><i class="bi bi-calculator-fill"></i> Bereken aantal tabletten</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderVloeibareMedForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Voorgeschreven dosis</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="prescribed" placeholder="bijv. 150" min="0" step="any">
        <span class="unit-label">mg</span>
      </div>
      <div class="field-error" id="err-prescribed" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Beschikbare sterkte (stock)</label>
      <span class="form-sublabel">bijv. 300 mg per 5 ml</span>
      <div class="form-input-row">
        <input class="form-input" type="number" id="stockMg" placeholder="300" min="0" step="any">
        <span class="unit-label">mg</span>
        <span class="unit-label">per</span>
        <input class="form-input" type="number" id="stockMl" placeholder="5" min="0" step="any">
        <span class="unit-label">ml</span>
      </div>
      <div class="field-error" id="err-stockMg" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcVloeibareMed()"><i class="bi bi-calculator-fill"></i> Bereken ml</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderMgPerMlForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Voorgeschreven dosis</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="dose" placeholder="bijv. 50" min="0" step="any">
        <span class="unit-label">mg</span>
      </div>
      <div class="field-error" id="err-dose" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Concentratie ampul/flacon</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="concentration" placeholder="bijv. 10" min="0" step="any">
        <span class="unit-label">mg/ml</span>
      </div>
      <div class="field-error" id="err-concentration" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcMgPerMl()"><i class="bi bi-calculator-fill"></i> Bereken ml</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderMgPerKgForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Gewicht patiënt</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="weight" placeholder="bijv. 70" min="0" step="any">
        <span class="unit-label">kg</span>
      </div>
      <div class="field-error" id="err-weight" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Voorgeschreven dosis</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="dose" placeholder="bijv. 5" min="0" step="any">
        <select class="form-select" id="doseUnit" style="width:90px;padding:13px 8px">
          <option>mg/kg</option><option>µg/kg</option><option>g/kg</option>
        </select>
      </div>
      <div class="field-error" id="err-dose" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Maximale dosis (optioneel)</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="maxDose" placeholder="max. mg" min="0" step="any">
        <span class="unit-label">mg</span>
      </div>
    </div>
    <button class="calc-btn" onclick="calcMgPerKg()"><i class="bi bi-calculator-fill"></i> Bereken dosis</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderMgPerKgDagForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Gewicht patiënt</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="weight" placeholder="bijv. 60" min="0" step="any">
        <span class="unit-label">kg</span>
      </div>
      <div class="field-error" id="err-weight" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Voorgeschreven dagdosis</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="dose" placeholder="bijv. 10" min="0" step="any">
        <span class="unit-label">mg/kg/dag</span>
      </div>
      <div class="field-error" id="err-dose" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Aantal giften per dag</label>
      <select class="form-select" id="timesPerDay">
        <option value="1">1× per dag</option>
        <option value="2">2× per dag</option>
        <option value="3" selected>3× per dag</option>
        <option value="4">4× per dag</option>
        <option value="6">6× per dag</option>
      </select>
    </div>
    <button class="calc-btn" onclick="calcMgPerKgDag()"><i class="bi bi-calculator-fill"></i> Bereken dagdosis en per gift</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderVerdunningForm() {
  return `<div class="calc-form" id="calcForm">
    <div style="margin-bottom:16px">
      <svg viewBox="0 0 280 90" style="width:100%;max-width:280px;display:block;margin:0 auto" aria-hidden="true">
        <!-- Beaker 1: geconcentreerd -->
        <rect x="10" y="20" width="80" height="60" rx="4" fill="#FF9500" opacity="0.15" stroke="#FF9500" stroke-width="2"/>
        <rect x="10" y="40" width="80" height="40" rx="0 0 4 4" fill="#FF9500" opacity="0.5"/>
        <text x="50" y="34" text-anchor="middle" font-size="10" fill="#FF9500" font-weight="700">C₁ · V₁</text>
        <text x="50" y="68" text-anchor="middle" font-size="9" fill="white" font-weight="600">stock</text>
        <!-- Pijl -->
        <line x1="100" y1="50" x2="170" y2="50" stroke="#888" stroke-width="2" stroke-dasharray="4"/>
        <polygon points="170,45 180,50 170,55" fill="#888"/>
        <text x="140" y="44" text-anchor="middle" font-size="8" fill="#888">+ oplosmiddel</text>
        <!-- Beaker 2: verdund -->
        <rect x="190" y="10" width="80" height="70" rx="4" fill="#FF9500" opacity="0.08" stroke="#FF9500" stroke-width="2"/>
        <rect x="190" y="55" width="80" height="25" rx="0 0 4 4" fill="#FF9500" opacity="0.25"/>
        <text x="230" y="26" text-anchor="middle" font-size="10" fill="#FF9500" font-weight="700">C₂ · V₂</text>
        <text x="230" y="68" text-anchor="middle" font-size="9" fill="#FF9500" font-weight="600">eindoplossing</text>
      </svg>
    </div>
    <div class="alert alert-info">
      <span class="alert-icon">ℹ️</span>
      <span>Laat precies één veld leeg — dat is de onbekende waarde die berekend wordt.</span>
    </div>
    <div class="form-group">
      <label class="form-label">C₁ — Beginconcentratie</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="c1" placeholder="leeg = onbekend" min="0" step="any">
        <span class="unit-label">mg/ml</span>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">V₁ — Volume stock</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="v1" placeholder="leeg = onbekend" min="0" step="any">
        <span class="unit-label">ml</span>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">C₂ — Gewenste concentratie</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="c2" placeholder="leeg = onbekend" min="0" step="any">
        <span class="unit-label">mg/ml</span>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">V₂ — Eindvolume</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="v2" placeholder="leeg = onbekend" min="0" step="any">
        <span class="unit-label">ml</span>
      </div>
      <div class="field-error" id="err-general" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcVerdunning()"><i class="bi bi-calculator-fill"></i> Bereken</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderEenhedenForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="tabs">
      <button class="tab-btn active" id="tab-weight" onclick="switchTab('weight')">Gewicht</button>
      <button class="tab-btn" id="tab-volume" onclick="switchTab('volume')">Volume</button>
      <button class="tab-btn" id="tab-time" onclick="switchTab('time')">Tijd</button>
    </div>
    <div id="tab-content-weight">
      <div class="form-group">
        <label class="form-label">Waarde</label>
        <input class="form-input" type="number" id="weightVal" placeholder="bijv. 0,5" step="any">
      </div>
      <div class="form-group">
        <label class="form-label">Van</label>
        <select class="form-select" id="weightFrom">
          <option value="ng">ng (nanogram)</option>
          <option value="µg">µg (microgram)</option>
          <option value="mg" selected>mg (milligram)</option>
          <option value="g">g (gram)</option>
          <option value="kg">kg (kilogram)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Naar</label>
        <select class="form-select" id="weightTo">
          <option value="ng">ng (nanogram)</option>
          <option value="µg" selected>µg (microgram)</option>
          <option value="mg">mg (milligram)</option>
          <option value="g">g (gram)</option>
          <option value="kg">kg (kilogram)</option>
        </select>
      </div>
    </div>
    <div id="tab-content-volume" hidden>
      <div class="form-group">
        <label class="form-label">Waarde</label>
        <input class="form-input" type="number" id="volumeVal" placeholder="bijv. 500" step="any">
      </div>
      <div class="form-group">
        <label class="form-label">Van</label>
        <select class="form-select" id="volumeFrom">
          <option value="µl">µl (microliter)</option>
          <option value="ml" selected>ml (milliliter)</option>
          <option value="dl">dl (deciliter)</option>
          <option value="L">L (liter)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Naar</label>
        <select class="form-select" id="volumeTo">
          <option value="µl">µl (microliter)</option>
          <option value="ml">ml (milliliter)</option>
          <option value="dl">dl (deciliter)</option>
          <option value="L" selected>L (liter)</option>
        </select>
      </div>
    </div>
    <div id="tab-content-time" hidden>
      <div class="form-group">
        <label class="form-label">Waarde</label>
        <input class="form-input" type="number" id="timeVal" placeholder="bijv. 90" step="any">
      </div>
      <div class="form-group">
        <label class="form-label">Van</label>
        <select class="form-select" id="timeFrom">
          <option value="seconden">seconden</option>
          <option value="minuten" selected>minuten</option>
          <option value="uren">uren</option>
          <option value="dagen">dagen</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Naar</label>
        <select class="form-select" id="timeTo">
          <option value="seconden">seconden</option>
          <option value="minuten">minuten</option>
          <option value="uren" selected>uren</option>
          <option value="dagen">dagen</option>
        </select>
      </div>
    </div>
    <button class="calc-btn" onclick="calcEenheden()"><i class="bi bi-calculator-fill"></i> Bereken</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderVochtbalansForm() {
  const fields = (items, prefix, color) => items.map(([id, label]) =>
    `<div class="vocht-row">
      <label>${label}</label>
      <input type="number" id="${prefix}_${id}" placeholder="0" min="0" step="any">
      <span style="font-size:0.75rem;color:var(--clr-text-muted)">ml</span>
    </div>`).join('');

  const intake = [['drinken','Drinken'], ['sondevoeding','Sondevoeding'], ['infuus','Infuus'],
    ['medicatie','Medicatie i.v.'], ['overig','Overige intake']];
  const output = [['urine','Urine'], ['drain','Drain'], ['stoma','Stoma'],
    ['braaksel','Braaksel'], ['diarree','Diarree'], ['overig','Overige verliezen']];

  return `<div class="calc-form" id="calcForm">
    <div class="vocht-grid">
      <div class="vocht-col intake">
        <h4>📥 Intake</h4>
        ${fields(intake, 'in', 'accent')}
      </div>
      <div class="vocht-col output">
        <h4>📤 Output</h4>
        ${fields(output, 'out', 'error')}
      </div>
    </div>
    <button class="calc-btn" style="margin-top:16px" onclick="calcVochtbalans()"><i class="bi bi-calculator-fill"></i> Bereken balans</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderUrineproductieForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Urinevolume</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="volume" placeholder="bijv. 210" min="0" step="any">
        <span class="unit-label">ml</span>
      </div>
      <div class="field-error" id="err-volume" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Gewicht patiënt</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="weight" placeholder="bijv. 70" min="0" step="any">
        <span class="unit-label">kg</span>
      </div>
      <div class="field-error" id="err-weight" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Meetperiode</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="time" placeholder="bijv. 3" min="0" step="any">
        <span class="unit-label">uur</span>
      </div>
      <div class="field-error" id="err-time" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcUrineproductie()"><i class="bi bi-calculator-fill"></i> Bereken</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderBmiForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Gewicht</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="weight" placeholder="bijv. 70" min="0" step="any">
        <span class="unit-label">kg</span>
      </div>
      <div class="field-error" id="err-weight" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Lengte</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="height" placeholder="bijv. 1,75" min="0" step="any">
        <span class="unit-label">m</span>
      </div>
      <div class="field-error" id="err-height" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcBmi()"><i class="bi bi-calculator-fill"></i> Bereken BMI</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderBsaForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="form-group">
      <label class="form-label">Gewicht</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="weight" placeholder="bijv. 70" min="0" step="any">
        <span class="unit-label">kg</span>
      </div>
      <div class="field-error" id="err-weight" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Lengte</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="height" placeholder="bijv. 175" min="0" step="any">
        <span class="unit-label">cm</span>
      </div>
      <div class="field-error" id="err-height" hidden></div>
    </div>
    <button class="calc-btn" onclick="calcBsa()"><i class="bi bi-calculator-fill"></i> Bereken BSA</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

function renderKaliumDeficitForm() {
  return `<div class="calc-form" id="calcForm">
    <div class="alert alert-info" style="margin-bottom:16px">
      <span class="alert-icon">ℹ️</span>
      <span>Vul de concentratie van het voorbereid infuuszakje in en de voorgeschreven dosis.</span>
    </div>
    <div class="form-group">
      <label class="form-label">Voorgeschreven dosis K⁺</label>
      <div class="form-input-row">
        <input class="form-input" type="number" id="prescribedMmol" placeholder="bijv. 20" min="0" step="any">
        <span class="unit-label">mmol</span>
      </div>
      <div class="field-error" id="err-prescribedMmol" hidden></div>
    </div>
    <div class="form-group">
      <label class="form-label">Infuuszak bevat</label>
      <span class="form-sublabel">bijv. 40 mmol KCl in 1000 ml NaCl 0,9%</span>
      <div class="form-input-row">
        <input class="form-input" type="number" id="bagMmol" placeholder="40" min="0" step="any" style="max-width:90px">
        <span class="unit-label">mmol in</span>
        <input class="form-input" type="number" id="bagMl" placeholder="1000" min="0" step="any" style="max-width:100px">
        <span class="unit-label">ml</span>
      </div>
      <div class="field-error" id="err-bagMmol" hidden></div>
    </div>
    <div class="alert alert-warning" style="margin-bottom:12px">
      <span class="alert-icon">⚠️</span>
      <span>Max. infusiesnelheid: 20 mmol/uur perifeer, 40 mmol/uur centraal. Nooit onverdund KCl IV.</span>
    </div>
    <button class="calc-btn" onclick="calcKaliumInfuus()"><i class="bi bi-calculator-fill"></i> Bereken toe te dienen ml</button>
    <button class="reset-btn" onclick="resetForm()">↺ Wissen</button>
    <div id="result" class="result-section" hidden></div>
  </div>`;
}

/* =============================================
   RESULT RENDERER
   ============================================= */

function renderResult(result, calcId) {
  if (!result) return '';
  State.lastResult = result;

  const isFav = Storage.isFavorite(calcId || '');
  const mainValue = result.displayResult || String(result.roundedResult);
  const unit = result.unit || '';

  let specialContent = '';

  // Voor vochtbalans: toon intake/output
  if (result.type === 'vochtbalans') {
    const sign = result.balance >= 0 ? '+' : '';
    specialContent = `
      <div style="display:flex;gap:16px;margin-top:12px">
        <div style="flex:1;text-align:center">
          <div style="font-size:0.75rem;opacity:0.8">Intake</div>
          <div style="font-size:1.25rem;font-weight:700">${Math.round(result.totalIntake)} ml</div>
        </div>
        <div style="flex:1;text-align:center">
          <div style="font-size:0.75rem;opacity:0.8">Output</div>
          <div style="font-size:1.25rem;font-weight:700">${Math.round(result.totalOutput)} ml</div>
        </div>
      </div>`;
  }

  // Voor mg/kg/dag: toon dagdosis én per gift
  let extraCard = '';
  if (result.type === 'mg-per-kg-dag') {
    extraCard = `
    <div class="result-card" style="background:var(--clr-accent);margin-top:0">
      <div class="result-label">Dagdosis</div>
      <div class="result-value">${result.dailyDose.value}</div>
      <div class="result-unit">${result.dailyDose.unit}</div>
    </div>`;
  }

  // BMI categorieën
  let bmiTable = '';
  if (result.type === 'bmi') {
    bmiTable = `<div class="steps-panel">
      <h3>📊 BMI-categorieën</h3>
      ${[['< 18,5','Ondergewicht'],['18,5–24,9','Normaal gewicht'],['25–29,9','Overgewicht'],['≥ 30','Obesitas']].map(([range, cat]) =>
        `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--clr-border-light);font-size:0.875rem">
          <span>${range}</span><span style="color:${result.category===cat?'var(--clr-primary)':'var(--clr-text-muted)'};font-weight:${result.category===cat?700:400}">${cat}</span>
        </div>`).join('')}
    </div>`;
  }

  const html = `
    ${result.warnings.map(w => `<div class="alert ${w.startsWith('⚠️') ? 'alert-warning' : 'alert-info'}"><span class="alert-icon">${w.startsWith('⚠️') ? '⚠️' : 'ℹ️'}</span><span>${w.replace(/^[⚠️ℹ️]\s*/,'')}</span></div>`).join('')}

    <div class="result-card">
      <div class="result-label">${calcId ? (CALCS[calcId]?.title || 'Resultaat') : 'Resultaat'}</div>
      <div class="result-value">${mainValue}</div>
      ${unit ? `<div class="result-unit">${unit}</div>` : ''}
      ${result.category ? `<div style="font-size:0.9rem;opacity:0.9;margin-top:4px">${result.category}</div>` : ''}
      <div class="result-formula">${result.formula || ''}</div>
      ${result.exactDisplay ? `<div class="result-exact">${result.exactDisplay}</div>` : ''}
      ${specialContent}
    </div>

    ${extraCard}

    <div class="result-actions">
      <button class="result-action-btn ${State.stepsVisible ? 'active' : ''}" id="stepsBtn" onclick="toggleSteps()">
        <i class="bi bi-list-ol"></i> Stappen
      </button>
      ${result.verify ? `<button class="result-action-btn ${State.verifyVisible ? 'active' : ''}" id="verifyBtn" onclick="toggleVerify()">
        <i class="bi bi-shield-check"></i> Controleer
      </button>` : '<div></div>'}
      <button class="result-action-btn ${isFav ? 'fav-active' : ''}" id="favBtn" onclick="toggleFavResult('${calcId}', this)">
        ${isFav ? '<i class="bi bi-star-fill" style="color:#FFB800"></i> Favoriet' : '<i class="bi bi-star"></i> Favoriet'}
      </button>
      <button class="result-action-btn" onclick="Router.navigate('exercises')">
        <i class="bi bi-lightbulb"></i> Oefen
      </button>
    </div>

    <div id="stepsPanel" ${State.stepsVisible ? '' : 'hidden'}>
      <div class="steps-panel">
        <h3><i class="bi bi-list-ol"></i> Hoe is dit berekend?</h3>
        ${(result.steps || []).map((s, i) => `
          <div class="step-item">
            <div class="step-num">${i+1}</div>
            <div class="step-content">
              <div class="step-label">${s.label}</div>
              <div class="step-value">${s.value}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>

    <div id="verifyPanel" ${(State.verifyVisible && result.verify) ? '' : 'hidden'}>
      ${result.verify ? `<div class="verify-panel">
        <span class="verify-icon">${result.verify.ok ? '✅' : '⚠️'}</span>
        <div class="verify-text">
          <div class="verify-formula">Controle: ${result.verify.formula}</div>
          <div style="margin-top:4px">${result.verify.text}</div>
        </div>
      </div>` : ''}
    </div>

    ${bmiTable}

    <div class="disclaimer">
      <span class="dis-icon">⚕️</span>
      <span>Rekenkundige uitkomst. Controleer altijd met het voorschrift en het geldende protocol. Deze app vervangt geen professionele beoordeling.</span>
    </div>`;

  return html;
}

/* =============================================
   CALCULATION HANDLERS
   ============================================= */

function getVal(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  const v = el.value.replace(',', '.');
  return v === '' ? null : parseFloat(v);
}
function getStr(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}
function getTimeHours(urenId, minutenId) {
  const h = getVal(urenId) || 0;
  const m = getVal(minutenId) || 0;
  if (h === 0 && m === 0) return null;
  return h + m / 60;
}

function showErrors(errors) {
  document.querySelectorAll('.field-error').forEach(el => { el.hidden = true; el.textContent = ''; });
  document.querySelectorAll('.form-input, .form-select').forEach(el => el.classList.remove('error'));
  let first = null;
  Object.entries(errors).forEach(([field, msg]) => {
    const errEl = document.getElementById(`err-${field}`);
    if (errEl) { errEl.textContent = '⚠️ ' + msg; errEl.hidden = false; }
    const input = document.getElementById(field);
    if (input) { input.classList.add('error'); if (!first) first = input; }
  });
  if (first) first.focus();
}

function showResultHtml(html) {
  const el = document.getElementById('result');
  if (!el) return;
  el.innerHTML = html;
  el.hidden = false;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetForm() {
  State.stepsVisible = false;
  State.verifyVisible = false;
  document.querySelectorAll('.form-input').forEach(el => { el.value = ''; el.classList.remove('error'); });
  document.querySelectorAll('.field-error').forEach(el => { el.hidden = true; });
  const result = document.getElementById('result');
  if (result) { result.hidden = true; result.innerHTML = ''; }
}

function toggleSteps() {
  State.stepsVisible = !State.stepsVisible;
  const panel = document.getElementById('stepsPanel');
  const btn = document.getElementById('stepsBtn');
  if (panel) panel.hidden = !State.stepsVisible;
  if (btn) btn.classList.toggle('active', State.stepsVisible);
}

function toggleVerify() {
  State.verifyVisible = !State.verifyVisible;
  const panel = document.getElementById('verifyPanel');
  const btn = document.getElementById('verifyBtn');
  if (panel) panel.hidden = !State.verifyVisible;
  if (btn) btn.classList.toggle('active', State.verifyVisible);
}

function toggleFav(id, btn) {
  const nowFav = Storage.toggleFavorite(id);
  const starHtml = nowFav ? '<i class="bi bi-star-fill" style="color:#FFB800"></i>' : '<i class="bi bi-star"></i>';
  if (btn) btn.innerHTML = starHtml;
  document.querySelectorAll('.fav-star, #headerFavBtn, #favBtn').forEach(b => {
    if (b !== btn && b.getAttribute('onclick')?.includes(`'${id}'`)) {
      b.innerHTML = starHtml;
    }
  });
}

function toggleFavResult(calcId, btn) {
  const nowFav = Storage.toggleFavorite(calcId);
  btn.innerHTML = nowFav
    ? '<i class="bi bi-star-fill" style="color:#FFB800"></i> Favoriet'
    : '<i class="bi bi-star"></i> Favoriet';
  btn.classList.toggle('fav-active', nowFav);
  const headerBtn = document.getElementById('headerFavBtn');
  if (headerBtn) headerBtn.innerHTML = nowFav ? '<i class="bi bi-star-fill" style="color:#FFB800"></i>' : '<i class="bi bi-star"></i>';
}

function switchTab(name) {
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.id === `tab-${name}`);
  });
  document.querySelectorAll('[id^="tab-content-"]').forEach(c => {
    c.hidden = c.id !== `tab-content-${name}`;
  });
}

// ---- Berekeningsfuncties ----

function calcPompstand() {
  const volume = getVal('volume');
  const timeH = getTimeHours('uren', 'minuten');
  const errors = Validation.validatePumpRate({ volume, time: timeH });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculatePumpRate({ volumeMl: volume, timeHours: timeH });
  showResultHtml(renderResult(result, 'pompstand'));
  Storage.addRecent({ calcId: 'pompstand', summary: `${volume} ml in ${timeH.toFixed(2)} uur = ${result.roundedResult} ml/uur` });
}

function calcToedieningsduur() {
  const volume = getVal('volume');
  const rate = getVal('rate');
  const errors = Validation.validateInfusionTime({ volume, rate });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateInfusionTime({ volumeMl: volume, rateMlPerHour: rate });
  showResultHtml(renderResult(result, 'toedieningsduur'));
  Storage.addRecent({ calcId: 'toedieningsduur', summary: `${volume} ml bij ${rate} ml/uur = ${result.displayResult}` });
}

function calcEindtijd() {
  const startTime = getStr('startTime');
  const volume = getVal('volume');
  const rate = getVal('rate');
  const errors = Validation.validateEndTime({ startTime, volume, rate });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateEndTime({ startTime, volumeMl: volume, rateMlPerHour: rate });
  showResultHtml(renderResult(result, 'eindtijd'));
  Storage.addRecent({ calcId: 'eindtijd', summary: `Start ${startTime} → klaar om ${result.endTime}` });
}

function calcDruppelsnelheid() {
  const volume = getVal('volume');
  const timeH = getTimeHours('uren', 'minuten');
  const dropFactor = getVal('dropFactor');
  const errors = Validation.validateDropRate({ volume, time: timeH, dropFactor });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const timeMin = timeH * 60;
  const result = Calculations.calculateDropRate({ volumeMl: volume, timeMinutes: timeMin, dropFactor });
  showResultHtml(renderResult(result, 'druppelsnelheid'));
  Storage.addRecent({ calcId: 'druppelsnelheid', summary: `${volume} ml / ${timeMin} min (factor ${dropFactor}) = ${result.roundedResult} druppels/min` });
}

function calcDruppelsConversie() {
  const df = getVal('dropFactor');
  if (!df) { alert('Kies een druppelfactor.'); return; }
  const activeTab = document.querySelector('.tab-btn.active')?.id;
  let result;
  if (activeTab === 'tab-ml') {
    const mlph = getVal('mlPerHour');
    if (!mlph) { alert('Vul de pompstand in.'); return; }
    result = Calculations.calculateDropsFromMlPerHour({ mlPerHour: mlph, dropFactor: df });
    showResultHtml(renderResult(result, 'druppels_conversie'));
  } else {
    const drops = getVal('dropsPerMin');
    if (!drops) { alert('Vul de druppelsnelheid in.'); return; }
    result = Calculations.calculateMlPerHourFromDrops({ dropsPerMin: drops, dropFactor: df });
    showResultHtml(renderResult(result, 'druppels_conversie'));
  }
}

function calcTabletten() {
  const prescribed = getVal('prescribed');
  const available = getVal('available');
  const pUnit = getStr('prescribedUnit');
  const aUnit = getStr('availableUnit');
  const errors = Validation.validateTablets({ prescribed, available });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  // eenheden omrekenen naar mg
  const weightConvert = { 'µg': 0.001, 'mg': 1, 'g': 1000 };
  const pMg = prescribed * (weightConvert[pUnit] || 1);
  const aMg = available * (weightConvert[aUnit] || 1);
  if (pUnit !== aUnit) {
    const warns = document.getElementById('result');
  }
  const result = Calculations.calculateTablets({ prescribedMg: pMg, availableMg: aMg });
  showResultHtml(renderResult(result, 'tabletten'));
  Storage.addRecent({ calcId: 'tabletten', summary: `${prescribed} ${pUnit} → ${result.roundedResult} tablet(ten)` });
}

function calcVloeibareMed() {
  const prescribed = getVal('prescribed');
  const stockMg = getVal('stockMg');
  const stockMl = getVal('stockMl');
  const errors = Validation.validateLiquidMed({ prescribed, stockMg, stockMl });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateLiquidMed({ prescribedMg: prescribed, stockMg, stockMl });
  showResultHtml(renderResult(result, 'vloeibare_med'));
  Storage.addRecent({ calcId: 'vloeibare_med', summary: `${prescribed} mg uit ${stockMg}/${stockMl}ml = ${result.roundedResult} ml` });
}

function calcMgPerMl() {
  const dose = getVal('dose');
  const concentration = getVal('concentration');
  const errors = {};
  if (!dose || dose <= 0) errors.dose = 'Vul de dosis in.';
  if (!concentration || concentration <= 0) errors.concentration = 'Vul de concentratie in.';
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateVolumeFromConcentration({ doseMg: dose, concentrationMgMl: concentration });
  showResultHtml(renderResult(result, 'mg_per_ml'));
  Storage.addRecent({ calcId: 'mg_per_ml', summary: `${dose} mg ÷ ${concentration} mg/ml = ${result.roundedResult} ml` });
}

function calcMgPerKg() {
  const weight = getVal('weight');
  const dose = getVal('dose');
  const maxDose = getVal('maxDose');
  const unit = getStr('doseUnit').replace('/kg','');
  const errors = Validation.validateDosePerKg({ weight, dose });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateDosePerKg({ weightKg: weight, dosePerKg: dose, unit });
  if (maxDose) {
    const check = Calculations.checkMaxDose({ calculatedDose: result.roundedResult, maxDose, unit });
    result.warnings = [...(result.warnings || []), check.message];
  }
  showResultHtml(renderResult(result, 'mg_per_kg'));
  Storage.addRecent({ calcId: 'mg_per_kg', summary: `${weight} kg × ${dose} ${unit}/kg = ${result.roundedResult} ${unit}` });
}

function calcMgPerKgDag() {
  const weight = getVal('weight');
  const dose = getVal('dose');
  const timesPerDay = parseInt(getStr('timesPerDay')) || 1;
  const errors = Validation.validateDosePerKg({ weight, dose });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateDosePerKgPerDay({ weightKg: weight, dosePerKgDay: dose, timesPerDay });
  showResultHtml(renderResult(result, 'mg_per_kg_dag'));
  Storage.addRecent({ calcId: 'mg_per_kg_dag', summary: `${weight} kg × ${dose} mg/kg/dag (${timesPerDay}×) = ${result.dosePerGift.value} mg per gift` });
}

function calcVerdunning() {
  const c1 = getVal('c1');
  const v1 = getVal('v1');
  const c2 = getVal('c2');
  const v2 = getVal('v2');
  const nullCount = [c1, v1, c2, v2].filter(v => v === null).length;
  if (nullCount !== 1) {
    const errEl = document.getElementById('err-general');
    if (errEl) { errEl.textContent = '⚠️ Laat precies één veld leeg.'; errEl.hidden = false; }
    return;
  }
  const result = Calculations.calculateDilution({
    c1: c1 !== null ? c1 : null,
    v1: v1 !== null ? v1 : null,
    c2: c2 !== null ? c2 : null,
    v2: v2 !== null ? v2 : null,
  });
  showResultHtml(renderResult(result, 'verdunning'));
  Storage.addRecent({ calcId: 'verdunning', summary: `${result.unknown}=${result.roundedResult} ${result.unit}` });
}

let _currentEenhedenTab = 'weight';
function calcEenheden() {
  const tab = _currentEenhedenTab;
  let result;
  if (tab === 'weight') {
    const val = getVal('weightVal');
    const from = getStr('weightFrom');
    const to = getStr('weightTo');
    if (!val) { alert('Vul een waarde in.'); return; }
    result = Calculations.convertWeight({ value: val, from, to });
  } else if (tab === 'volume') {
    const val = getVal('volumeVal');
    const from = getStr('volumeFrom');
    const to = getStr('volumeTo');
    if (!val) { alert('Vul een waarde in.'); return; }
    result = Calculations.convertVolume({ value: val, from, to });
  } else {
    const val = getVal('timeVal');
    const from = getStr('timeFrom');
    const to = getStr('timeTo');
    if (!val) { alert('Vul een waarde in.'); return; }
    result = Calculations.convertTime({ value: val, from, to });
  }
  showResultHtml(renderResult(result, 'eenheden'));
}

function calcVochtbalans() {
  const fields = ['drinken','sondevoeding','infuus','medicatie','overig'];
  const outFields = ['urine','drain','stoma','braaksel','diarree','overig'];
  const intake = {};
  const output = {};
  fields.forEach(f => { intake[f] = getVal(`in_${f}`) || 0; });
  outFields.forEach(f => { output[f] = getVal(`out_${f}`) || 0; });
  const result = Calculations.calculateFluidBalance({ intake, output });
  showResultHtml(renderResult(result, 'vochtbalans'));
  Storage.addRecent({ calcId: 'vochtbalans', summary: `Balans: ${result.balance >= 0 ? '+' : ''}${Math.round(result.balance)} ml` });
}

function calcUrineproductie() {
  const volume = getVal('volume');
  const weight = getVal('weight');
  const time = getVal('time');
  const errors = Validation.validateUrineOutput({ volume, weight, time });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateUrineOutput({ volumeMl: volume, weightKg: weight, timeHours: time });
  showResultHtml(renderResult(result, 'urineproductie'));
  Storage.addRecent({ calcId: 'urineproductie', summary: `${volume} ml / ${weight} kg / ${time} uur = ${result.roundedResult} ml/kg/uur` });
}

function calcBmi() {
  const weight = getVal('weight');
  const height = getVal('height');
  const errors = Validation.validateBMI({ weight, height });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateBMI({ weightKg: weight, heightM: height });
  showResultHtml(renderResult(result, 'bmi'));
  Storage.addRecent({ calcId: 'bmi', summary: `${weight} kg / ${height}² m = BMI ${result.roundedResult}` });
}

function calcBsa() {
  const weight = getVal('weight');
  const height = getVal('height');
  const errors = Validation.validateBSA({ weight, height });
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateBSA({ weightKg: weight, heightCm: height });
  showResultHtml(renderResult(result, 'bsa'));
  Storage.addRecent({ calcId: 'bsa', summary: `${weight} kg / ${height} cm = ${result.roundedResult} m²` });
}

function calcKaliumInfuus() {
  const prescribedMmol = getVal('prescribedMmol');
  const bagMmol = getVal('bagMmol');
  const bagMl = getVal('bagMl');
  const errors = {};
  if (!prescribedMmol || prescribedMmol <= 0) errors.prescribedMmol = 'Vul de voorgeschreven dosis in.';
  if (!bagMmol || bagMmol <= 0) errors.bagMmol = 'Vul de hoeveelheid mmol in de zak in.';
  if (!bagMl || bagMl <= 0) errors.bagMl = 'Vul het volume van de zak in.';
  if (Validation.hasErrors(errors)) { showErrors(errors); return; }
  const result = Calculations.calculateKaliumInfuus({ prescribedMmol, bagMmol, bagMl });
  showResultHtml(renderResult(result, 'kalium_deficit'));
  Storage.addRecent({ calcId: 'kalium_deficit', summary: `${prescribedMmol} mmol K⁺ uit ${bagMmol} mmol/${bagMl} ml → ${result.roundedResult} ml` });
}

function calcKaliumDeficit() { calcKaliumInfuus(); }


/* =============================================
   EXERCISE VIEW
   ============================================= */

function renderExercises() {
  if (State.exerciseSession && State.exerciseSession.phase === 'question') {
    return renderExerciseQuestion();
  }
  if (State.exerciseSession && State.exerciseSession.phase === 'score') {
    return renderExerciseScore();
  }
  return renderExerciseStart();
}

function renderExerciseStart() {
  const profile = Storage.getProfile();
  const p = Storage.getProgress();
  const pct = p.total > 0 ? Math.round((p.correct / p.total) * 100) : 0;
  const goalReached = p.total >= profile.doel && pct >= 80;
  if (!State._levelSetByUser) State.exerciseLevel = State.exerciseLevel || 1;

  return `
<div class="page-header">
  <button class="back-btn" onclick="Router.navigate('home')" aria-label="Terug"><i class="bi bi-chevron-left"></i></button>
  <h1>Oefenen</h1>
</div>
<div class="main-content view-enter">
  <div class="exercise-start">

    ${goalReached ? `
    <div style="background:linear-gradient(135deg,#FFB800,#FF6B00);border-radius:var(--radius-xl);padding:16px;color:#fff;text-align:center;margin-bottom:16px">
      <div style="font-size:2rem">🎓</div>
      <div style="font-weight:800;font-size:1rem;margin:4px 0">Doel bereikt${profile.naam ? ', ' + profile.naam.split(' ')[0] : ''}!</div>
      <div style="font-size:0.8rem;opacity:0.9">${p.total} oefeningen · ${pct}% score · ${profile.niveau.toUpperCase()} niveau</div>
      <button onclick="Router.navigate('certificate')" style="margin-top:10px;background:rgba(255,255,255,0.25);border:none;color:#fff;padding:8px 18px;border-radius:20px;font-size:0.85rem;font-weight:600;cursor:pointer">Bekijk certificaat</button>
    </div>` : `
    <div style="background:var(--clr-surface);border-radius:var(--radius-xl);padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow-sm)">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:0.8rem;font-weight:600;color:var(--clr-text-secondary)">VOORTGANG NAAR DOEL</span>
        <span style="font-size:0.8rem;color:var(--clr-primary);font-weight:600">${p.total} / ${profile.doel} oefeningen</span>
      </div>
      <div style="background:var(--clr-fill);border-radius:4px;height:8px">
        <div style="background:var(--clr-primary);height:8px;border-radius:4px;width:${Math.min(100,Math.round(p.total/profile.doel*100))}%;transition:width 0.4s"></div>
      </div>
      <div style="font-size:0.75rem;color:var(--clr-text-muted);margin-top:6px">Bereik ${profile.doel} oefeningen met ≥80% score voor je certificaat</div>
    </div>`}

    <div class="section-title">Kies een onderwerp</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">
      <button class="quick-chip ${!State.exerciseCategory ? 'active' : ''}" onclick="State.exerciseCategory=null;this.closest('.main-content').querySelectorAll('.quick-chip').forEach(b=>b.classList.remove('active'));this.classList.add('active')">Alles</button>
      ${Exercises.categories.map(cat => `
      <button class="quick-chip ${State.exerciseCategory===cat.id ? 'active' : ''}" onclick="State.exerciseCategory='${cat.id}';document.querySelectorAll('.main-content .quick-chip').forEach(b=>b.classList.remove('active'));this.classList.add('active')">${cat.icon} ${cat.label}</button>`).join('')}
    </div>
    <div class="section-title">Niveau</div>
    <div class="level-grid">
      ${Exercises.levels.map(lvl => `
      <button class="level-btn ${State.exerciseLevel === lvl.id ? 'selected' : ''}" onclick="State.exerciseLevel=${lvl.id};State._levelSetByUser=true;document.querySelectorAll('.level-btn').forEach(b=>b.classList.remove('selected'));this.classList.add('selected')">
        <div style="font-size:1.1rem;font-weight:700;color:${lvl.kleur}">${lvl.label}</div>
        <div style="font-size:0.7rem;color:var(--clr-text-muted);margin-top:2px">${lvl.beschrijving}</div>
      </button>`).join('')}
    </div>
    <button class="calc-btn" onclick="startExercise()"><i class="bi bi-play-fill"></i> Start oefensessie</button>
    ${renderProgressSummary()}
  </div>
</div>`;
}

function renderProgressSummary() {
  const p = Storage.getProgress();
  if (p.total === 0) return '';
  const pct = Math.round((p.correct / p.total) * 100);
  return `
  <div class="section-title" style="margin-top:24px">📊 Mijn voortgang</div>
  <div style="background:var(--clr-surface);border:1.5px solid var(--clr-border-light);border-radius:var(--radius-lg);padding:16px;margin-bottom:16px">
    <div style="display:flex;justify-content:space-between;margin-bottom:12px">
      <div style="text-align:center;flex:1"><div style="font-size:1.5rem;font-weight:800;color:var(--clr-primary)">${p.correct}</div><div style="font-size:0.75rem;color:var(--clr-text-muted)">Goed</div></div>
      <div style="text-align:center;flex:1"><div style="font-size:1.5rem;font-weight:800;color:var(--clr-error)">${p.total-p.correct}</div><div style="font-size:0.75rem;color:var(--clr-text-muted)">Fout</div></div>
      <div style="text-align:center;flex:1"><div style="font-size:1.5rem;font-weight:800;color:var(--clr-accent)">${pct}%</div><div style="font-size:0.75rem;color:var(--clr-text-muted)">Goed</div></div>
    </div>
    ${Object.entries(p.byCategory).map(([cat, data]) => {
      const catLabel = Exercises.categories.find(c => c.id === cat)?.label || cat;
      const catPct = Math.round((data.correct / data.total) * 100);
      return `<div class="progress-item">
        <div class="progress-header"><span class="progress-name">${catLabel}</span><span class="progress-pct">${catPct}%</span></div>
        <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${catPct}%"></div></div>
      </div>`;
    }).join('')}
  </div>`;
}

function startExercise() {
  const q = Exercises.getRandom(State.exerciseCategory, State.exerciseLevel);
  if (!q) { alert('Geen oefenvragen beschikbaar voor deze selectie.'); return; }
  State.exerciseSession = {
    phase: 'question',
    current: q,
    answered: false,
    correct: null,
    totalAnswered: 0,
    totalCorrect: 0,
    done: [],
  };
  Router.navigate('exercises');
}

function renderExerciseQuestion() {
  const s = State.exerciseSession;
  const q = s.current;
  const catLabel = Exercises.categories.find(c => c.id === q.category)?.label || q.category;
  const levelLabel = Exercises.levels.find(l => l.id === q.level)?.label || `Niveau ${q.level}`;

  return `
<div class="page-header">
  <button class="back-btn" onclick="State.exerciseSession=null;Router.navigate('exercises')" aria-label="Stop"><i class="bi bi-x-lg"></i></button>
  <h1>Oefenen</h1>
</div>
<div class="main-content view-enter">
  <div class="exercise-card">
    <div class="exercise-meta">
      <span class="exercise-badge badge-cat">${catLabel}</span>
      <span class="exercise-badge badge-lvl">${levelLabel}</span>
    </div>
    <div class="exercise-situation">${q.situatie}</div>
    <div class="exercise-question">❓ ${q.vraag}</div>
    ${!s.answered ? `
    <div class="exercise-input-row">
      <input class="form-input" type="number" id="exerciseAnswer" placeholder="Jouw antwoord" step="any" onkeydown="if(event.key==='Enter')checkExerciseAnswer()">
      <button class="exercise-check-btn" onclick="checkExerciseAnswer()">✓</button>
    </div>` : ''}
    ${s.answered ? renderExerciseFeedback(q, s) : ''}
  </div>
  ${s.answered ? `
  <div class="exercise-nav">
    <button class="next-btn" onclick="nextExercise()">Volgende vraag <i class="bi bi-arrow-right"></i></button>
  </div>` : ''}
</div>`;
}

function renderExerciseFeedback(q, s) {
  return `<div class="exercise-feedback ${s.correct ? 'correct' : 'wrong'}">
    <div class="feedback-${s.correct ? 'correct' : 'wrong'}">
      <div class="feedback-title">${s.correct ? '✅ Goed!' : '❌ Niet helemaal goed'}</div>
    </div>
    ${!s.correct ? `
    <div style="margin-bottom:8px;font-size:0.875rem">
      <span style="color:#7F1D1D">Jouw antwoord: <strong>${s.userAnswer} ${q.eenheid}</strong></span><br>
      <span style="color:#065F46">Juist antwoord: <strong>${q.antwoord} ${q.eenheid}</strong></span>
    </div>` : `
    <div style="margin-bottom:8px;font-size:0.875rem;color:#065F46">${q.antwoord} ${q.eenheid}</div>`}
    <div class="exercise-steps">
      <p style="font-weight:600;margin-bottom:6px">🔍 Stap voor stap:</p>
      ${q.stappen.map(s => `<div style="display:flex;gap:6px;font-size:0.8125rem;color:var(--clr-text-muted);margin-bottom:4px"><span>→</span><span>${s}</span></div>`).join('')}
    </div>
    ${!s.correct && q.veelgemaakteFout ? `
    <div style="margin-top:10px;padding:10px;background:rgba(0,0,0,0.05);border-radius:8px;font-size:0.8125rem">
      <strong>💡 Veelgemaakte fout:</strong> ${q.veelgemaakteFout}
    </div>` : ''}
  </div>`;
}

function checkExerciseAnswer() {
  const input = document.getElementById('exerciseAnswer');
  if (!input || !input.value) { input?.focus(); return; }
  const s = State.exerciseSession;
  const check = Exercises.checkAnswer(s.current, input.value);
  s.answered = true;
  s.correct = check.correct;
  s.userAnswer = check.userAnswer;
  s.totalAnswered++;
  if (check.correct) s.totalCorrect++;
  Storage.updateProgress(s.current.category, check.correct);
  Router.navigate('exercises');
}

function nextExercise() {
  const s = State.exerciseSession;
  s.done.push(s.current.id);
  if (s.done.length >= 10) {
    s.phase = 'score';
    Router.navigate('exercises');
    return;
  }
  const next = Exercises.getRandom(State.exerciseCategory, State.exerciseLevel, s.done);
  if (!next) {
    s.phase = 'score';
    Router.navigate('exercises');
    return;
  }
  s.current = next;
  s.answered = false;
  s.correct = null;
  Router.navigate('exercises');
}

function renderExerciseScore() {
  const s = State.exerciseSession;
  const pct = s.totalAnswered > 0 ? Math.round((s.totalCorrect / s.totalAnswered) * 100) : 0;
  return `
<div class="page-header">
  <button class="back-btn" onclick="State.exerciseSession=null;Router.navigate('exercises')" aria-label="Terug"><i class="bi bi-chevron-left"></i></button>
  <h1>Resultaat</h1>
</div>
<div class="main-content view-enter">
  <div class="score-card">
    <div class="score-num">${s.totalCorrect} / ${s.totalAnswered}</div>
    <div class="score-label">vragen goed beantwoord</div>
    <div class="score-pct">${pct}%</div>
  </div>
  <div style="display:flex;gap:8px;margin-bottom:24px">
    <button class="calc-btn" onclick="startExercise()" style="margin:0"><i class="bi bi-arrow-clockwise"></i> Opnieuw oefenen</button>
    <button class="reset-btn" onclick="State.exerciseSession=null;Router.navigate('exercises')" style="margin:0">← Terug</button>
  </div>
  ${renderProgressSummary()}
</div>`;
}

/* =============================================
   FORMULAS VIEW
   ============================================= */

function renderFormulasView() {
  return `
<div class="page-header">
  <button class="back-btn" onclick="Router.navigate('home')" aria-label="Terug"><i class="bi bi-chevron-left"></i></button>
  <h1>Formules</h1>
</div>
<div class="main-content view-enter">
  <div class="search-bar" style="margin-top:16px">
    <input type="search" id="formulaSearch" placeholder="Zoek formule..." oninput="filterFormulas(this.value)">
  </div>
  <div id="formulaList">
    ${Formulas.map(f => renderFormulaCard(f)).join('')}
  </div>
</div>`;
}

function renderFormulaCard(f, open = false) {
  return `<div class="formula-card ${open ? 'open' : ''}" id="formula-${f.id}" onclick="toggleFormula('${f.id}')">
    <div class="formula-header">
      <span class="formula-icon">${f.icon}</span>
      <div>
        <div class="formula-name">${f.name}</div>
        <div class="formula-cat">${f.category}</div>
      </div>
      <span class="formula-toggle" id="ftoggle-${f.id}">${open ? '▲' : '▼'}</span>
    </div>
    <div class="formula-body" id="fbody-${f.id}" ${open ? '' : 'hidden'}>
      <div class="formula-box">${f.formula}</div>
      <p>${f.uitleg}</p>
      <div class="formula-example">
        <strong>Voorbeeld:</strong>
        ${f.voorbeeld.situatie}<br>
        <span style="color:var(--clr-text-muted)">${f.voorbeeld.berekening}</span><br>
        <strong style="color:var(--clr-primary)">→ ${f.voorbeeld.antwoord}</strong>
      </div>
      ${f.fouten && f.fouten.length ? `
      <div class="formula-fouten">
        <strong>⚠️ Let op:</strong>
        ${f.fouten.map(fout => `<div class="fout-item"><span>•</span><span>${fout}</span></div>`).join('')}
      </div>` : ''}
      <button class="reset-btn" style="margin-top:12px" onclick="event.stopPropagation();Router.navigate('calc','${f.id.replace(/-/g,'_')}')">🧮 Gebruik deze berekening</button>
    </div>
  </div>`;
}

const _openFormulas = new Set();
function toggleFormula(id) {
  if (_openFormulas.has(id)) _openFormulas.delete(id); else _openFormulas.add(id);
  const body = document.getElementById(`fbody-${id}`);
  const toggle = document.getElementById(`ftoggle-${id}`);
  const card = document.getElementById(`formula-${id}`);
  if (body) body.hidden = !_openFormulas.has(id);
  if (toggle) toggle.textContent = _openFormulas.has(id) ? '▲' : '▼';
  if (card) card.classList.toggle('open', _openFormulas.has(id));
}

function filterFormulas(query) {
  const q = query.toLowerCase();
  const list = document.getElementById('formulaList');
  if (!list) return;
  list.innerHTML = Formulas
    .filter(f => !q || f.name.toLowerCase().includes(q) || (f.tags || []).some(t => t.includes(q)) || f.uitleg.toLowerCase().includes(q))
    .map(f => renderFormulaCard(f, _openFormulas.has(f.id)))
    .join('') || '<div class="search-empty"><div class="search-empty-icon">🔍</div><p>Geen formules gevonden voor "' + query + '".</p></div>';
}

/* =============================================
   FAVORITES VIEW
   ============================================= */

function renderFavorites() {
  const favs = Storage.getFavorites();
  return `
<div class="page-header">
  <button class="back-btn" onclick="Router.navigate('home')" aria-label="Terug"><i class="bi bi-chevron-left"></i></button>
  <h1>Favorieten</h1>
</div>
<div class="main-content view-enter">
  ${favs.length === 0 ? `
  <div class="search-empty" style="margin-top:48px">
    <div class="search-empty-icon"><i class="bi bi-star" style="font-size:2.5rem"></i></div>
    <p>Nog geen favorieten.</p>
    <p class="text-muted">Tik op <i class="bi bi-star"></i> bij een berekening om die hier op te slaan.</p>
  </div>` : `
  <div class="calc-list list-view" style="margin-top:16px">
    ${favs.map(id => {
      const c = CALCS[id];
      if (!c) return '';
      return `<button class="calc-list-item" onclick="Router.navigate('calc','${id}')">
        <div class="item-icon" style="background:${c.color}"><i class="bi ${c.icon}"></i></div>
        <div class="item-info">
          <div class="item-name">${c.title}</div>
          <div class="item-sub">${c.subtitle}</div>
        </div>
        <button class="fav-star" onclick="event.stopPropagation();Storage.removeFavorite('${id}');Router.navigate('favorites')" title="Verwijder"><i class="bi bi-star-fill" style="color:#FFB800"></i></button>
        <i class="bi bi-chevron-right item-arrow"></i>
      </button>`;
    }).join('')}
  </div>`}
</div>`;
}

/* =============================================
   SETTINGS / PROFIEL VIEW
   ============================================= */

/* =============================================
   JURIDISCH / PRIVACY / VOORWAARDEN
   ============================================= */

function renderLegal(type) {
  const types = {
    privacy: {
      title: 'Privacybeleid',
      icon: 'bi-shield-check',
      content: `
        <h3 style="font-size:1rem;font-weight:700;margin:0 0 8px">Wat we opslaan</h3>
        <p>Reken op de zorg slaat uitsluitend gegevens op in de lokale opslag (localStorage) van jouw eigen apparaat. Er worden <strong>geen gegevens naar een server of derde partijen verzonden.</strong></p>
        <ul style="margin:8px 0 0 16px;line-height:1.9">
          <li>Naam en opleidingsniveau (alleen als je die invult)</li>
          <li>Oefenvoortgang en scores</li>
          <li>Favorieten en recente berekeningen</li>
          <li>App-instellingen (thema, modus)</li>
        </ul>
        <h3 style="font-size:1rem;font-weight:700;margin:16px 0 8px">Geen tracking</h3>
        <p>We gebruiken geen analytics, advertentietrackers of externe cookies. Bootstrap Icons wordt geladen via een CDN (cdn.jsdelivr.net) — hierbij wordt je IP-adres mogelijk gelogd door die CDN.</p>
        <h3 style="font-size:1rem;font-weight:700;margin:16px 0 8px">Jouw rechten (AVG/GDPR)</h3>
        <p>Je kunt je gegevens op elk moment inzien, corrigeren of verwijderen via <strong>Instellingen → Verwijder al mijn gegevens</strong>. Omdat alles lokaal staat, is er geen accountverwijderingsverzoek nodig.</p>
        <h3 style="font-size:1rem;font-weight:700;margin:16px 0 8px">Leeftijd</h3>
        <p>Deze app is bedoeld voor verpleegkundigen en zorgstudenten van 16 jaar en ouder. We verzamelen bewust geen gegevens van minderjarigen.</p>
        <h3 style="font-size:1rem;font-weight:700;margin:16px 0 8px">Contact</h3>
        <p>Vragen over privacy? Mail naar: <strong>info@rekenopzorg.nl</strong></p>
        <p style="margin-top:8px;color:var(--clr-text-muted);font-size:0.8rem">Versie 1.0 · Laatste update: december 2024</p>
      `,
    },
    terms: {
      title: 'Gebruiksvoorwaarden',
      icon: 'bi-file-text',
      content: `
        <h3 style="font-size:1rem;font-weight:700;margin:0 0 8px">Doel van de app</h3>
        <p>Reken op de zorg is een rekenhulpmiddel voor verpleegkundigen en zorgstudenten. De app ondersteunt rekenvaardigheden, maar vervangt <strong>nooit</strong> professioneel medisch oordeel, geldende protocollen of het voorschrift van een arts.</p>
        <h3 style="font-size:1rem;font-weight:700;margin:16px 0 8px">Disclaimer</h3>
        <p>Controleer elke berekening altijd met het geldende protocol en het voorschrift. De ontwikkelaar aanvaardt geen aansprakelijkheid voor schade die voortvloeit uit het gebruik van deze app in een klinische situatie.</p>
        <h3 style="font-size:1rem;font-weight:700;margin:16px 0 8px">Geen medisch advies</h3>
        <p>De app bevat geen diagnostiek, behandeladvies of medicatieaanbevelingen. Alle formules zijn deterministisch en gebaseerd op standaard verpleegkundige rekenwijzen.</p>
        <h3 style="font-size:1rem;font-weight:700;margin:16px 0 8px">Leeftijd</h3>
        <p>Gebruik is bedoeld voor personen van 16 jaar en ouder in een opleiding of beroep in de gezondheidszorg.</p>
        <h3 style="font-size:1rem;font-weight:700;margin:16px 0 8px">Intellectueel eigendom</h3>
        <p>De inhoud en code van deze app zijn eigendom van de ontwikkelaar. Bootstrap Icons valt onder de MIT-licentie.</p>
        <p style="margin-top:8px;color:var(--clr-text-muted);font-size:0.8rem">Versie 1.0 · Laatste update: december 2024</p>
      `,
    },
  };

  const doc = types[type] || types.privacy;
  return `
<div class="page-header">
  <button class="back-btn" onclick="Router.navigate('profile')" aria-label="Terug naar instellingen"><i class="bi bi-chevron-left"></i></button>
  <h1>${doc.title}</h1>
</div>
<div class="main-content view-enter">
  <div style="background:var(--clr-surface);border-radius:var(--radius-xl);padding:20px 16px;box-shadow:var(--shadow-sm);font-size:0.875rem;line-height:1.7;color:var(--clr-text)">
    ${doc.content}
  </div>
</div>`;
}

function showConsentBanner() {
  if (Storage.hasConsented()) return;
  const banner = document.createElement('div');
  banner.id = 'consentBanner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-modal', 'true');
  banner.setAttribute('aria-label', 'Toestemming voor lokale opslag');
  banner.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:999;background:var(--clr-surface);border-top:1px solid var(--clr-border);padding:16px 20px 32px;box-shadow:0 -4px 24px rgba(0,0,0,0.12)';
  banner.innerHTML = `
    <div style="max-width:480px;margin:0 auto">
      <div style="font-weight:700;font-size:0.95rem;margin-bottom:6px"><i class="bi bi-shield-check" style="color:var(--clr-primary);margin-right:6px"></i>Jouw gegevens</div>
      <p style="font-size:0.82rem;color:var(--clr-text-secondary);line-height:1.5;margin-bottom:12px">Deze app slaat je naam, voortgang en instellingen <strong>alleen op je eigen apparaat</strong> op. Niets gaat naar een server. Geen cookies, geen tracking.</p>
      <div style="display:flex;gap:8px">
        <button onclick="document.getElementById('consentBanner').remove();Storage.setConsented()" style="flex:1;background:var(--clr-primary);color:#fff;border:none;border-radius:10px;padding:11px;font-size:0.875rem;font-weight:600;cursor:pointer">Begrepen</button>
        <button onclick="Router.navigate('legal','privacy')" style="background:var(--clr-fill);color:var(--clr-text);border:none;border-radius:10px;padding:11px 14px;font-size:0.875rem;cursor:pointer">Meer info</button>
      </div>
    </div>`;
  document.body.appendChild(banner);
}

function renderCertificate() {
  const profile = Storage.getProfile();
  const p = Storage.getProgress();
  const pct = p.total > 0 ? Math.round((p.correct / p.total) * 100) : 0;
  const today = new Date().toLocaleDateString('nl-NL', { day:'numeric', month:'long', year:'numeric' });
  const niveauLabel = profile.niveau === 'hbo' ? 'HBO Verpleegkunde' : 'MBO Verpleegkunde';
  return `
<div class="page-header">
  <button class="back-btn" onclick="Router.navigate('exercises')" aria-label="Terug"><i class="bi bi-chevron-left"></i></button>
  <h1>Certificaat</h1>
</div>
<div class="main-content view-enter">
  <div style="background:linear-gradient(145deg,#1A73E8,#005BBB);border-radius:var(--radius-xl);padding:28px 24px;text-align:center;color:#fff;margin-bottom:16px;position:relative;overflow:hidden">
    <div style="position:absolute;top:-20px;right:-20px;font-size:5rem;opacity:0.1">🎓</div>
    <div style="font-size:2.8rem;margin-bottom:8px">🎓</div>
    <div style="font-size:0.75rem;letter-spacing:2px;text-transform:uppercase;opacity:0.8;margin-bottom:6px">Certificaat van deelname</div>
    <div style="font-size:0.9rem;opacity:0.9">Reken op de zorg</div>
  </div>

  <div style="background:var(--clr-surface);border-radius:var(--radius-xl);padding:24px;text-align:center;box-shadow:var(--shadow-sm);margin-bottom:12px">
    <div style="font-size:1.5rem;font-weight:800;margin-bottom:4px">${profile.naam || 'Gebruiker'}</div>
    <div style="font-size:0.85rem;color:var(--clr-text-muted);margin-bottom:20px">${niveauLabel}</div>
    <div style="font-size:0.8rem;color:var(--clr-text-muted);margin-bottom:6px">heeft succesvol afgerond:</div>
    <div style="font-size:1rem;font-weight:700;color:var(--clr-primary);margin-bottom:16px">Verpleegkundige Rekenvaardigheden</div>
    <div style="display:flex;justify-content:center;gap:28px;margin-bottom:20px">
      <div>
        <div style="font-size:1.6rem;font-weight:800;color:#34C759">${pct}%</div>
        <div style="font-size:0.72rem;color:var(--clr-text-muted)">score</div>
      </div>
      <div style="width:1px;background:var(--clr-border)"></div>
      <div>
        <div style="font-size:1.6rem;font-weight:800;color:var(--clr-primary)">${p.total}</div>
        <div style="font-size:0.72rem;color:var(--clr-text-muted)">oefeningen</div>
      </div>
      <div style="width:1px;background:var(--clr-border)"></div>
      <div>
        <div style="font-size:1.6rem;font-weight:800;color:#FF9500">${p.correct}</div>
        <div style="font-size:0.72rem;color:var(--clr-text-muted)">correct</div>
      </div>
    </div>
    <div style="font-size:0.78rem;color:var(--clr-text-muted)">${today}</div>
  </div>

  <button class="calc-btn" onclick="Router.navigate('exercises')"><i class="bi bi-arrow-left"></i> Terug naar oefeningen</button>
</div>`;
}

function saveProfileData() {
  const naam = document.getElementById('profileNaam')?.value?.trim() || '';
  const niveau = document.getElementById('profileNiveau')?.value || 'mbo';
  Storage.saveProfile({ naam, niveau });
  Router.navigate('profile');
}

function renderProfile() {
  const settings = Storage.getSettings();
  const p = Storage.getProgress();
  const profile = Storage.getProfile();
  const initials = profile.naam ? profile.naam.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) : '?';
  return `
<div class="page-header">
  <h1>Profiel</h1>
</div>
<div class="main-content view-enter">
  <div class="section-title">Mijn profiel</div>
  <div style="background:var(--clr-surface);border-radius:var(--radius-xl);box-shadow:var(--shadow-sm);padding:20px 16px;margin-bottom:4px">
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
      <div style="width:52px;height:52px;border-radius:50%;background:var(--clr-primary);display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.1rem;font-weight:700;flex-shrink:0">${initials}</div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:1rem">${profile.naam || 'Voer je naam in'}</div>
        <div style="font-size:0.8rem;color:var(--clr-text-muted)">${profile.niveau === 'hbo' ? 'HBO Verpleegkunde' : 'MBO Verpleegkunde'}</div>
      </div>
    </div>
    <div class="form-group" style="margin-bottom:12px">
      <label class="form-label" style="font-size:13px">Naam</label>
      <input class="form-input" id="profileNaam" type="text" placeholder="Jouw naam" value="${profile.naam || ''}" style="font-size:15px">
    </div>
    <div class="form-group" style="margin-bottom:0">
      <label class="form-label" style="font-size:13px">Opleidingsniveau</label>
      <select class="form-select" id="profileNiveau" style="width:100%;padding:13px 16px;font-size:15px">
        <option value="mbo" ${profile.niveau==='mbo'?'selected':''}>MBO Verpleegkunde</option>
        <option value="hbo" ${profile.niveau==='hbo'?'selected':''}>HBO Verpleegkunde</option>
      </select>
    </div>
    <button class="calc-btn" style="margin-top:14px" onclick="saveProfileData()"><i class="bi bi-check-lg"></i> Opslaan</button>
  </div>

  <div class="section-title" style="margin-top:20px">Weergave</div>
  <div style="background:var(--clr-surface);border:1.5px solid var(--clr-border-light);border-radius:var(--radius-lg);padding:0 16px">
    <div class="setting-item">
      <div><div class="setting-label">Donkere modus</div><div class="setting-sub">Automatisch, licht of donker</div></div>
      <select class="form-select" style="width:120px;padding:8px 12px;font-size:0.875rem" onchange="setTheme(this.value)">
        <option value="auto" ${settings.theme==='auto'?'selected':''}>Automatisch</option>
        <option value="light" ${settings.theme==='light'?'selected':''}>☀️ Licht</option>
        <option value="dark" ${settings.theme==='dark'?'selected':''}>🌙 Donker</option>
      </select>
    </div>
    <div class="setting-item">
      <div><div class="setting-label">Modus</div><div class="setting-sub">Bepaalt hoeveel uitleg je ziet</div></div>
      <select class="form-select" style="width:130px;padding:8px 12px;font-size:0.875rem" onchange="Storage.saveSetting('mode',this.value)">
        <option value="praktijk" ${settings.mode==='praktijk'?'selected':''}>Praktijk</option>
        <option value="leer" ${settings.mode==='leer'?'selected':''}>Leerstand</option>
      </select>
    </div>
    <div class="setting-item" style="border:none">
      <div><div class="setting-label">Geschiedenis opslaan</div><div class="setting-sub">Recente berekeningen bijhouden</div></div>
      <label class="toggle-switch">
        <input type="checkbox" ${settings.saveHistory ? 'checked' : ''} onchange="Storage.saveSetting('saveHistory',this.checked)">
        <span class="toggle-slider"></span>
      </label>
    </div>
  </div>

  <div class="section-title" style="margin-top:20px">📊 Statistieken</div>
  <div style="background:var(--clr-surface);border:1.5px solid var(--clr-border-light);border-radius:var(--radius-lg);padding:16px">
    <div style="display:flex;gap:16px;text-align:center">
      <div style="flex:1"><div style="font-size:1.5rem;font-weight:800;color:var(--clr-primary)">${p.total}</div><div style="font-size:0.75rem;color:var(--clr-text-muted)">Oefeningen</div></div>
      <div style="flex:1"><div style="font-size:1.5rem;font-weight:800;color:var(--clr-accent)">${p.correct}</div><div style="font-size:0.75rem;color:var(--clr-text-muted)">Goed</div></div>
      <div style="flex:1"><div style="font-size:1.5rem;font-weight:800;color:var(--clr-error)">${p.total-p.correct}</div><div style="font-size:0.75rem;color:var(--clr-text-muted)">Fout</div></div>
    </div>
    ${p.total > 0 ? `<button class="reset-btn" style="margin-top:12px" onclick="if(confirm('Weet je zeker dat je je voortgang wil wissen?')){Storage.set('progress',{total:0,correct:0,byCategory:{}});Router.navigate('profile')}">Voortgang wissen</button>` : ''}
  </div>

  <div class="section-title" style="margin-top:20px">Juridisch & privacy</div>
  <div style="background:var(--clr-surface);border-radius:var(--radius-xl);box-shadow:var(--shadow-sm);overflow:hidden">
    <button onclick="Router.navigate('legal','privacy')" style="display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;background:none;border:none;border-bottom:1px solid var(--clr-border-light);cursor:pointer;text-align:left">
      <i class="bi bi-shield-check" style="color:var(--clr-primary);font-size:1.1rem;width:20px"></i>
      <span style="flex:1;font-size:0.9rem;color:var(--clr-text)">Privacybeleid</span>
      <i class="bi bi-chevron-right" style="color:var(--clr-text-muted);font-size:0.8rem"></i>
    </button>
    <button onclick="Router.navigate('legal','terms')" style="display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;background:none;border:none;cursor:pointer;text-align:left">
      <i class="bi bi-file-text" style="color:var(--clr-primary);font-size:1.1rem;width:20px"></i>
      <span style="flex:1;font-size:0.9rem;color:var(--clr-text)">Gebruiksvoorwaarden</span>
      <i class="bi bi-chevron-right" style="color:var(--clr-text-muted);font-size:0.8rem"></i>
    </button>
  </div>

  <div class="section-title" style="margin-top:20px">Gegevens</div>
  <div style="background:var(--clr-surface);border-radius:var(--radius-xl);box-shadow:var(--shadow-sm);padding:14px 16px">
    <p style="font-size:0.82rem;color:var(--clr-text-muted);line-height:1.5;margin-bottom:12px">Al je gegevens staan uitsluitend op dit apparaat. Niets wordt naar een server gestuurd. Je kunt alles verwijderen via de knop hieronder.</p>
    <button class="reset-btn" onclick="if(confirm('Weet je zeker dat je ALLE gegevens wil verwijderen? Dit kan niet ongedaan worden gemaakt.')){Storage.deleteAllData();Router.navigate('home')}" style="width:100%;background:var(--clr-error-bg,rgba(255,45,85,0.08));color:var(--clr-error,#FF2D55);border:1.5px solid var(--clr-error,#FF2D55)">
      <i class="bi bi-trash3"></i> Verwijder al mijn gegevens
    </button>
  </div>

  <div class="section-title" style="margin-top:20px">Over de app</div>
  <div style="background:var(--clr-surface);border-radius:var(--radius-xl);box-shadow:var(--shadow-sm);padding:16px;font-size:0.875rem;line-height:1.7">
    <p style="font-weight:700;margin-bottom:4px">Reken op de zorg</p>
    <p style="color:var(--clr-text-muted);font-size:0.8rem">Versie 1.0 · december 2024</p>
    <p style="margin-top:10px;color:var(--clr-text-secondary)">Rekenhulpmiddel voor verpleegkundigen en zorgstudenten. Alle berekeningen zijn deterministisch — geen AI, geen aannames.</p>
    <p style="margin-top:8px;color:var(--clr-warning);font-size:0.8rem"><i class="bi bi-exclamation-triangle-fill"></i> Controleer altijd met het voorschrift en het geldende protocol.</p>
    <p style="margin-top:10px;font-size:0.8rem;color:var(--clr-text-muted)">Contact: <strong>info@rekenopzorg.nl</strong></p>
  </div>
</div>`;
}

function setTheme(theme) {
  Storage.saveSetting('theme', theme);
  if (theme === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', theme);
}

/* =============================================
   SEARCH
   ============================================= */

function performSearch(query) {
  State.searchQuery = query;
  const mainContent = document.getElementById('mainContent');
  const searchResults = document.getElementById('searchResults');
  if (!query.trim()) {
    if (mainContent) mainContent.hidden = false;
    if (searchResults) searchResults.hidden = true;
    return;
  }
  if (mainContent) mainContent.hidden = true;
  if (searchResults) {
    searchResults.hidden = false;
    const q = query.toLowerCase();
    const matches = Object.values(CALCS).filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.subtitle.toLowerCase().includes(q) ||
      c.category.includes(q)
    );
    const formulaMatches = Formulas.filter(f =>
      f.name.toLowerCase().includes(q) ||
      (f.tags || []).some(t => t.includes(q))
    );

    searchResults.innerHTML = matches.length + formulaMatches.length === 0 ? `
      <div class="search-empty">
        <div class="search-empty-icon">🔍</div>
        <p>Geen resultaten voor "<strong>${query}</strong>"</p>
        <p class="text-muted">Probeer andere zoekwoorden zoals "pomp", "mg" of "druppels".</p>
      </div>` : `
      ${matches.length ? `<div class="section-title">Berekeningen</div>
      <div class="calc-list">${matches.map(c => `
        <button class="calc-list-item" onclick="Router.navigate('calc','${c.id}');State.searchQuery='';document.getElementById('searchInput').value=''">
          <div class="item-icon" style="background:${c.color}"><i class="bi ${c.icon}"></i></div>
          <div class="item-info"><div class="item-name">${c.title}</div><div class="item-sub">${c.subtitle}</div></div>
          <i class="bi bi-chevron-right item-arrow"></i>
        </button>`).join('')}</div>` : ''}
      ${formulaMatches.length ? `<div class="section-title">Formules</div>
      <div class="calc-list">${formulaMatches.map(f => `
        <button class="calc-list-item" onclick="Router.navigate('formulas')">
          <div class="item-icon" style="background:#FF9500"><i class="bi bi-book-fill"></i></div>
          <div class="item-info"><div class="item-name">${f.name}</div><div class="item-sub">${f.uitleg.slice(0,60)}...</div></div>
          <i class="bi bi-chevron-right item-arrow"></i>
        </button>`).join('')}</div>` : ''}`;
  }
}

/* =============================================
   APP CORE
   ============================================= */

const App = {
  render() {
    const { currentView, currentParams } = Router;
    const container = document.getElementById('appContent');
    if (!container) return;

    State.stepsVisible = false;
    State.verifyVisible = false;

    let html = '';
    switch (currentView) {
      case 'home': html = renderHome(); break;
      case 'category': html = renderCategory(currentParams[0]); break;
      case 'calc': html = renderCalc(currentParams[0]); break;
      case 'exercises': html = renderExercises(); break;
      case 'formulas': html = renderFormulasView(); break;
      case 'favorites': html = renderFavorites(); break;
      case 'profile': html = renderProfile(); break;
      case 'certificate': html = renderCertificate(); break;
      case 'legal': html = renderLegal(currentParams[0]); break;
      default: html = renderHome();
    }

    container.innerHTML = html;
    this.updateNav(currentView);

    // Setup event listeners
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => performSearch(e.target.value));
      if (State.searchQuery) searchInput.value = State.searchQuery;
    }

    // Restore theme
    const settings = Storage.getSettings();
    if (settings.theme !== 'auto') document.documentElement.setAttribute('data-theme', settings.theme);
    else document.documentElement.removeAttribute('data-theme');

    // Track eenheden tab
    _currentEenhedenTab = 'weight';
    const origSwitchTab = window.switchTab;
    window.switchTab = function(name) {
      if (['weight','volume','time'].includes(name)) _currentEenhedenTab = name;
      origSwitchTab && origSwitchTab(name);
    };
  },

  updateNav(view) {
    document.querySelectorAll('.nav-item, .side-nav-item').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.view === view ||
          (btn.dataset.view === 'home' && (view === 'home' || view === 'category' || view === 'calc'))) {
        btn.classList.add('active');
      }
    });
  },

  init() {
    this.render();
    // Handle browser back/forward (not used here but good practice)
  },
};

// ---- GLOBAL INIT ----
document.addEventListener('DOMContentLoaded', () => {
  Router.navigate('home');
  setTimeout(showConsentBanner, 800);

  // Setup tab switching (override to also track current tab)
  const origST = window.switchTab;
  window.switchTab = function(name) {
    if (['weight','volume','time'].includes(name)) _currentEenhedenTab = name;
    // default tab implementation
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.id === `tab-${name}`));
    document.querySelectorAll('[id^="tab-content-"]').forEach(c => { c.hidden = c.id !== `tab-content-${name}`; });
  };
});
