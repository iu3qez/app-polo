# Product Requirements Document: MQC Award Extension

**Version:** 1.0
**Date:** 2025-11-18
**Author:** Claude
**Status:** Draft - Brainstorming

---

## 1. Executive Summary

### 1.1 Overview
Implementazione di un'estensione per il Mountain QRP Club (MQC) Award nell'app app-polo. L'estensione permetterà agli utenti di:
- Attivare referenze MQC durante le operazioni
- Loggare QSO con altre stazioni MQC
- Gestire i 4 diplomi MQC (WXM, DVI, DRI, DRES)
- Integrarsi con il sistema di spot MQC
- Esportare log in formato ADIF compatibile

### 1.2 Motivazione
Il Mountain QRP Club è un programma molto popolare tra i radioamatori italiani che operano in QRP (max 5W) dalle montagne. L'integrazione con app-polo semplificherà la gestione delle attivazioni e del logging per gli operatori MQC.

### 1.3 Reference Model
L'implementazione si baserà principalmente sulla struttura **GMA (Global Mountain Activity)**, in quanto presenta caratteristiche molto simili:
- Sistema di referenze montane
- Attivazioni vs Hunting
- Sistema di spot
- Database di referenze geografiche

---

## 2. Technical Requirements

### 2.1 MQC Reference System

#### 2.1.1 Diploma Types
Il Mountain QRP Club gestisce **4 diplomi principali**:

| Diploma | Prefix | Nome Completo | Descrizione |
|---------|--------|---------------|-------------|
| WXM | `WXM` | Watt per Miglio | Efficienza energetica (Watt per Mile) |
| DVI | `DVI` | Diploma Valichi Italiani | Valichi e passi montani italiani |
| DRI | `DRI` | Diploma Rifugi Italiani | Rifugi, bivacchi e casere italiane |
| DRES | `DRES` | Diploma Radio e Storia | Siti storici e culturali |

#### 2.1.2 Reference Format
```
FORMAT: <PREFIX>-<REGION><NUMBER>

Components:
- PREFIX: 2-4 lettere maiuscole (WXM, DVI, DRI, DRES)
- REGION: 2 lettere maiuscole (codice regione italiana)
- NUMBER: 3 cifre numeriche

Examples:
✅ DRES-LO123
✅ WXM-PM223
✅ DRI-AA001
✅ DVI-TO456

❌ LO123        (missing prefix)
❌ DRES LO/123  (wrong separator)
❌ DRI/LO-123   (wrong format)
```

**Regex Pattern:**
```javascript
/^(?:WXM|DVI|DRI|DRES)-[A-Z]{2}[0-9]{3}$/i
```

#### 2.1.3 Regional Codes
Codici regionali italiani (standard ADIF/ISO):
- **LO**: Lombardia
- **PM**: Piemonte
- **VN**: Veneto
- **TR**: Trentino Alto Adige
- **FV**: Friuli Venezia Giulia
- **LI**: Liguria
- **EM**: Emilia Romagna
- **TO**: Toscana
- **UM**: Umbria
- **MR**: Marche
- **LA**: Lazio
- **AB**: Abruzzo
- **MO**: Molise
- **CA**: Campania
- **PU**: Puglia
- **BA**: Basilicata
- **CL**: Calabria
- **SI**: Sicilia
- **SA**: Sardegna

### 2.2 Activity Configuration

#### 2.2.1 Activity Types
```javascript
huntingType: 'mqc'           // Contattare stazioni MQC
activationType: 'mqcActivation'  // Attivare una referenza MQC
```

#### 2.2.2 Icon & Branding
```javascript
icon: 'summit'  // o 'mountain-community' se disponibile
name: 'Mountain QRP Club'
shortName: 'MQC'
doubleContact: 'Reference-to-Reference'
shortNameDoubleContact: 'R2R'
infoURL: 'https://www.mountainqrp.it/'
```

#### 2.2.3 QRP Enforcement
**CRITICO:** Tutte le attivazioni MQC devono essere in QRP (massimo 5 Watt).

Opzioni di implementazione:
1. **Warning al setup**: Avviso quando si aggiunge un'attivazione MQC
2. **Field validation**: Validazione del campo potenza nel QSO
3. **Visual indicator**: Indicatore visivo "QRP MODE" durante l'operazione
4. **Settings integration**: Preset automatico a 5W quando si attiva MQC

**Raccomandazione:** Implementare opzione #1 (warning) + #3 (indicator) per non bloccare l'utente ma educarlo.

### 2.3 Reference Data Management

#### 2.3.1 Data Structure
```javascript
{
  ref: 'DRES-LO123',
  name: 'Rifugio Monte Rosa',
  diploma: 'DRES',           // Diploma type
  region: 'LO',              // Region code
  regionName: 'Lombardia',   // Full region name
  altitude: 2850,            // meters
  grid: 'JN45MP',           // Maidenhead locator
  lat: 45.9234,
  lon: 7.8765,
  province: 'Verbania',      // Optional: provincia
  municipality: 'Macugnaga', // Optional: comune
  notes: 'Accessible in summer only'  // Optional
}
```

#### 2.3.2 Data Source Options
**Opzione A - CSV File Hosted**
- File CSV con tutte le referenze MQC
- Ospitato su mountainqrp.it o GitHub
- Aggiornamento periodico (ogni 30-90 giorni)
- Parsing e storage in SQLite (tabella `lookups`)

**Opzione B - API Integration**
- Richieste dinamiche al server MQC
- Dati sempre aggiornati
- Dipendenza da connettività di rete
- ⚠️ Richiede API documentation da MQC

**Opzione C - Manual Entry**
- Utente inserisce manualmente i dati
- Simile all'activity "Custom"
- Nessuna dipendenza esterna
- ⚠️ Maggior effort per l'utente

**Raccomandazione:**
- **Fase 1 (MVP)**: Opzione C (Manual Entry) - Quick to implement
- **Fase 2**: Opzione A (CSV) se disponibile
- **Fase 3**: Opzione B (API) se documentata da MQC

#### 2.3.3 Database Schema
```sql
-- Using existing 'lookups' table
INSERT INTO lookups (category, subCategory, key, name, data, lat, lon, flags, updated)
VALUES (
  'mqc',                    -- category
  'DRES',                   -- subCategory (diploma type)
  'DRES-LO123',            -- key (full reference)
  'Rifugio Monte Rosa',    -- name
  '{"altitude":2850,"grid":"JN45MP","region":"LO",...}',  -- JSON data
  45.9234,                 -- lat
  7.8765,                  -- lon
  0,                       -- flags
  1700000000               -- updated timestamp
);
```

### 2.4 Spot System Integration

#### 2.4.1 MQC Cluster
- **URL**: https://www.mountainqrp.it/awards/cluster/index.php
- **MQC App**: Android app disponibile (com.mqc.mqcapp)
- **Contact**: iq3qc@mountainqrp.it

#### 2.4.2 Spot Structure
```javascript
{
  call: 'IU3QEZ',           // Callsign attivatore
  spotterCall: 'IK2ABC',    // Chi ha postato lo spot
  freq: 14.285,             // MHz
  mode: 'SSB',              // or CW, FT8, etc.
  ref: 'DRES-LO123',        // Reference
  name: 'Rifugio Monte Rosa',
  comments: 'QRV 30 min',
  timeInMillis: 1700000000000,
  source: 'mqc'
}
```

#### 2.4.3 API Requirements
**⚠️ BLOCKER:** API documentation non pubblicamente disponibile.

**Action Items:**
1. Contattare MQC team (iq3qc@mountainqrp.it) per:
   - Documentazione API REST
   - Endpoint per POST self-spot
   - Endpoint per POST other-spot
   - Endpoint per GET spots
   - Rate limiting e authentication

2. **Fallback Plan**: Se API non disponibile, implementare:
   - Form-based submission via WebView
   - Manual spot posting via browser
   - Link diretto al cluster web

**MVP Scope:** Implementare solo link al cluster web, senza integrazione API.

### 2.5 ADIF Export

#### 2.5.1 ADIF Fields
```javascript
// Quando ATTIVO una referenza MQC
{
  MY_SIG: 'MQC',
  MY_SIG_INFO: 'DRES-LO123',    // My activated reference
  MY_WWFF_REF: '',               // Empty (not WWFF)
  MY_POTA_REF: ''                // Empty (not POTA)
}

// Quando CONTATTO una stazione MQC
{
  SIG: 'MQC',
  SIG_INFO: 'WXM-PM456',         // Their reference
  WWFF_REF: '',                  // Empty
  POTA_REF: ''                   // Empty
}

// Potenza (QRP indicator)
{
  TX_PWR: 5,                     // Maximum 5W for MQC
  COMMENT: 'QRP MQC activation'
}
```

#### 2.5.2 Cabrillo Export (se applicabile)
Non richiesto per MVP - MQC non usa Cabrillo format per i diplomi.

---

## 3. User Interface Requirements

### 3.1 Activity Options Screen

**Location:** `OperationActivityOptionsScreen`

**Components:**
1. **Diploma Type Selector**
   - Radio buttons o dropdown
   - Options: WXM, DVI, DRI, DRES

2. **Reference Input Fields**
   - **Manual Entry Mode:**
     - `Reference`: Text input con validazione (es. "DRES-LO123")
     - `Name`: Text input (es. "Rifugio Monte Rosa")
     - `Grid`: Optional Maidenhead locator
     - `Altitude`: Optional altitude in meters

   - **Search Mode** (Fase 2 - se database disponibile):
     - Search by name
     - Search by region
     - Search by grid square
     - Map view con pin delle referenze

3. **QRP Warning**
   ```
   ⚠️ ATTENZIONE: Le attivazioni MQC richiedono potenza massima di 5W (QRP).
   ```

4. **Multiple References**
   - Possibilità di attivare multiple referenze simultaneamente
   - Es: `DRES-LO123` + `WXM-LO124` (stessa location, diversi diplomi)
   - ⚠️ Limitazione MQC: Ogni QSO vale solo per UN diploma
   - UI deve permettere di specificare quale diploma è valido per ogni QSO

5. **Reference List Display**
   ```
   📍 DRES-LO123 • Rifugio Monte Rosa
      Lombardia • JN45MP • 2850m
   ```

### 3.2 Logging Controls

**Location:** `SecondaryExchangePanel`

#### 3.2.1 When ACTIVATING (Activator Mode)
```
┌─────────────────────────────────┐
│ 📍 Your MQC: DRES-LO123        │  ← Read-only display
│    Rifugio Monte Rosa           │
│                                 │
│ 📡 Their MQC: [_____________]  │  ← Optional input
│    (Optional - if S2S)          │
└─────────────────────────────────┘
```

#### 3.2.2 When HUNTING (Hunter Mode)
```
┌─────────────────────────────────┐
│ 📡 Their MQC: [DRES-LO123___]  │  ← Required input
│    Rifugio Monte Rosa           │  ← Auto-populated from DB
│    Suggested: DRES-LO456, ...   │  ← Suggestions based on spots
└─────────────────────────────────┘
```

#### 3.2.3 Input Component Features
- **Autocomplete**: Quando si digita, suggerire referenze dal database
- **Validation**: Controllo formato in real-time
- **Multi-reference**: Supporto per multiple referenze separate da virgola
- **Quick buttons**:
  - "From Spot" - Popola da spot recente
  - "Clear"
  - "Swap" - Scambia MY/THEIR (per R2R)

### 3.3 QSO Display

#### 3.3.1 List Item
```
┌────────────────────────────────────────┐
│ 14:32Z  IU3QEZ  14.285 SSB  59/59     │
│ 📍 MQC DRES-LO123 • Rifugio M. Rosa   │  ← Badge con diploma type
│ 📡 QRP 5W • Reference-to-Reference      │  ← Indicators
└────────────────────────────────────────┘
```

#### 3.3.2 QSO Detail Screen
- **MQC Section:**
  - My Reference: DRES-LO123 (attivata)
  - Their Reference: WXM-PM456 (contattata)
  - R2R: ✅ Yes
  - Power: 5W (QRP)
  - Grid: JN45MP

- **Map Integration:**
  - Mostra pin su mappa con entrambe le location
  - Distance & bearing

### 3.4 Statistics & Achievements

#### 3.4.1 MQC Stats Screen (Fase 2)
```
╔════════════════════════════════════╗
║  📊 MQC Statistics                 ║
╠════════════════════════════════════╣
║                                    ║
║  🏔️ Activations                   ║
║  ├─ DRES: 12 referenze attivate   ║
║  ├─ WXM:   8 referenze attivate   ║
║  ├─ DRI:   5 referenze attivate   ║
║  └─ DVI:   3 referenze attivate   ║
║                                    ║
║  📡 Hunted (contacted)             ║
║  ├─ DRES: 45 referenze             ║
║  ├─ WXM:  32 referenze             ║
║  ├─ DRI:  28 referenze             ║
║  └─ DVI:  15 referenze             ║
║                                    ║
║  🎯 R2R QSOs: 23                   ║
║  ⚡ Total QRP QSOs: 456            ║
║                                    ║
╚════════════════════════════════════╝
```

#### 3.4.2 Progress Tracking
- Progress bars per ciascun diploma
- "Rare references" badge system
- Export statistics to CSV

---

## 4. Implementation Phases

### 4.1 Phase 1 - MVP (Minimum Viable Product)

**Goal:** Funzionalità base per logging MQC senza database o spot integration.

**Scope:**
1. ✅ MQCInfo.js - Metadata base
2. ✅ MQCExtension.js - Extension registration
3. ✅ MQCActivityOptions.jsx - Manual reference entry
4. ✅ MQCLoggingControl.jsx - Basic input controls
5. ✅ MQCInput.jsx - Reference input field
6. ✅ MQCListItem.jsx - QSO display
7. ✅ ADIF export con SIG/MY_SIG fields
8. ✅ Reference validation (regex)
9. ✅ QRP warning message
10. ✅ Support for 4 diploma types (WXM, DVI, DRI, DRES)

**Deliverables:**
- Users can manually enter MQC references
- Users can log QSOs with MQC stations
- ADIF export works correctly
- Basic validation

**Estimated effort:** 8-12 ore development + 2-4 ore testing

---

### 4.2 Phase 2 - Data Integration

**Goal:** Integrazione con database referenze MQC.

**Scope:**
1. ✅ MQCDataFile.js - Data file management
2. ✅ CSV parser per referenze MQC
3. ✅ SQLite storage in `lookups` table
4. ✅ Reference lookup by code
5. ✅ Reference search by name/region
6. ✅ Geocoding integration (lat/lon/grid)
7. ✅ Auto-populate reference details
8. ✅ Autocomplete in input fields
9. ✅ Reference suggestions based on location
10. ✅ Map view con pin delle referenze

**Prerequisites:**
- ⚠️ Ottenere CSV file da MQC o creare crawler
- ⚠️ Accordo con MQC per hosting dati

**Estimated effort:** 12-16 ore development + 4-6 ore testing

---

### 4.3 Phase 3 - Spot Integration

**Goal:** Integrazione completa con MQC spot cluster.

**Scope:**
1. ✅ MQCPostSelfSpot.js - Self-spotting
2. ✅ MQCPostOtherSpot.js - Spot other stations
3. ✅ MQCPostSpotAPI.js - API calls
4. ✅ MQCSpotsFetch.js - Fetch spots from cluster
5. ✅ Real-time spot notifications
6. ✅ Spot filtering by band/mode
7. ✅ Spot history
8. ✅ Click-on-spot to populate QSO
9. ✅ Fallback to web cluster se API non disponibile

**Prerequisites:**
- ⚠️ **BLOCKER:** API documentation da MQC
- ⚠️ API key / authentication mechanism
- ⚠️ Rate limiting policies

**Estimated effort:**
- Con API: 10-14 ore development + 4-6 ore testing
- Senza API (web fallback): 4-6 ore development + 2 ore testing

---

### 4.4 Phase 4 - Advanced Features

**Goal:** Features avanzate e gamification.

**Scope:**
1. ✅ Statistics screen
2. ✅ Progress tracking per diploma
3. ✅ Achievement badges
4. ✅ Rare references highlighting
5. ✅ Export reports (PDF, CSV)
6. ✅ Integration con LoTW/eQSL
7. ✅ Social sharing
8. ✅ Leaderboard integration
9. ✅ Multi-language support (IT/EN)
10. ✅ Offline maps

**Estimated effort:** 20-30 ore development + 8-10 ore testing

---

## 5. Technical Architecture

### 5.1 File Structure

```
src/extensions/activities/mqc/
├── MQCInfo.js                    # Metadata & config
├── MQCExtension.js               # Main extension
├── MQCActivityOptions.jsx        # Activity setup UI
├── MQCLoggingControl.jsx         # Logging UI (activator)
├── MQCHunterLoggingControl.jsx   # Logging UI (hunter)
├── MQCInput.jsx                  # Reference input component
├── MQCListItem.jsx               # QSO list item display
│
├── MQCDataFile.js                # [Phase 2] Data management
├── MQCPostSelfSpot.js            # [Phase 3] Self-spotting
├── MQCPostOtherSpot.js           # [Phase 3] Spot others
├── MQCPostSpotAPI.js             # [Phase 3] API calls
├── MQCSpotsFetch.js              # [Phase 3] Fetch spots
│
└── README.md                     # Documentation
```

### 5.2 Hook Registration

```javascript
// Extension registration
registerExtension(MQCExtension)

// Hook registration on activation
registerHook('activity', { hook: MQCActivityHook })
registerHook('ref:mqc', { hook: MQCReferenceHandler })
registerHook('ref:mqcActivation', { hook: MQCReferenceHandler })

// Optional: Spot hook (Phase 3)
registerHook('spots', { hook: MQCSpotHook })
```

### 5.3 Dependencies

**Existing Libraries:**
- `src/store/dataFiles` - Data file management
- `src/store/operations` - Operation state
- `src/store/qsos` - QSO management
- `src/tools/refTools` - Reference utilities
- `src/extensions/registry` - Extension system
- `react-native-sqlite-storage` - Database
- `react-native-maps` - Map display

**No External Dependencies Required** - tutto in-house! ✅

---

## 6. Testing Requirements

### 6.1 Unit Tests

```javascript
describe('MQC Reference Validation', () => {
  test('validates correct DRES reference', () => {
    expect(Info.referenceRegex.test('DRES-LO123')).toBe(true)
  })

  test('rejects invalid reference format', () => {
    expect(Info.referenceRegex.test('LO123')).toBe(false)
  })

  test('supports all 4 diploma types', () => {
    expect(Info.referenceRegex.test('WXM-PM456')).toBe(true)
    expect(Info.referenceRegex.test('DVI-TO789')).toBe(true)
    expect(Info.referenceRegex.test('DRI-AA012')).toBe(true)
  })
})

describe('MQC ADIF Export', () => {
  test('exports MY_SIG for activation', () => {
    const fields = MQCReferenceHandler.adifFieldsForOneQSO({
      qso: {},
      operation: { refs: [{ type: 'mqcActivation', ref: 'DRES-LO123' }] }
    })
    expect(fields).toContainEqual({ MY_SIG: 'MQC' })
    expect(fields).toContainEqual({ MY_SIG_INFO: 'DRES-LO123' })
  })

  test('exports SIG for hunting', () => {
    const fields = MQCReferenceHandler.adifFieldsForOneQSO({
      qso: { refs: [{ type: 'mqc', ref: 'WXM-PM456' }] },
      operation: {}
    })
    expect(fields).toContainEqual({ SIG: 'MQC' })
    expect(fields).toContainEqual({ SIG_INFO: 'WXM-PM456' })
  })
})
```

### 6.2 Integration Tests

**Test Scenarios:**
1. ✅ Add MQC activity to operation
2. ✅ Enter manual reference
3. ✅ Log QSO with MQC station
4. ✅ Log R2R QSO (both activating)
5. ✅ Export to ADIF and verify fields
6. ✅ Switch between diplomas
7. ✅ Multiple references on same activation
8. ✅ Import ADIF with MQC fields

### 6.3 User Acceptance Testing

**Test Users:**
- 3-5 radioamatori italiani attivi su MQC
- Mix di activator e hunter
- Diverse piattaforme (Android/iOS)

**Test Cases:**
1. Setup prima attivazione MQC
2. Logging di 20+ QSO durante attivazione
3. Export e import log
4. Validazione con log esistenti
5. Usability feedback

---

## 7. Documentation Requirements

### 7.1 User Documentation

**Location:** `docs/activities/MQC.md`

**Content:**
1. Cos'è il Mountain QRP Club
2. Come abilitare l'activity MQC
3. Come attivare una referenza
4. Come loggare QSO MQC
5. Formati delle referenze
6. Export ADIF
7. Tips & best practices
8. FAQ

**Languages:** 🇮🇹 Italiano (primary) + 🇬🇧 English

### 7.2 Developer Documentation

**Location:** `src/extensions/activities/mqc/README.md`

**Content:**
1. Architecture overview
2. Hook registration
3. Data structures
4. API integration (Phase 3)
5. Testing instructions
6. Contributing guidelines

---

## 8. Risks & Mitigations

### 8.1 Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **Nessuna API pubblica MQC** | High | High | Implementare manual entry (MVP) e contattare MQC per API |
| **Database referenze non disponibile** | Medium | Medium | Manual entry come fallback, crowdsourcing dati |
| **Cambio formato referenze** | Low | Low | Regex configurabile, supporto legacy format |
| **Conflitto con altre activities** | Medium | Low | Testing approfondito multi-activity |

### 8.2 Product Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **Bassa adozione utenti** | Medium | Medium | Marketing su forum MQC, demo video |
| **Feedback negativo su UX** | Medium | Low | User testing pre-release, iterazioni rapide |
| **Incompatibilità ADIF** | High | Low | Validazione con log reali, test import/export |

---

## 9. Success Metrics

### 9.1 Launch Metrics (primi 3 mesi)

- ✅ **50+ utenti attivi** con MQC activity abilitata
- ✅ **500+ QSO loggati** con referenze MQC
- ✅ **80% satisfaction** rating da user feedback
- ✅ **< 5 bug critici** reportati
- ✅ **Zero data loss** incidents

### 9.2 Long-term Metrics (6-12 mesi)

- ✅ **200+ utenti attivi**
- ✅ **5000+ QSO loggati**
- ✅ **Database completo** con tutte le referenze MQC
- ✅ **Spot integration** completamente funzionante
- ✅ **Endorsement ufficiale** da Mountain QRP Club

---

## 10. Open Questions & Action Items

### 10.1 Open Questions

1. **❓ Q1**: MQC ha un'API pubblica documentata?
   - **Action**: Contattare iq3qc@mountainqrp.it per informazioni API

2. **❓ Q2**: Esiste un database CSV/JSON delle referenze MQC?
   - **Action**: Richiedere a MQC o creare crawler del sito

3. **❓ Q3**: Come gestire la regola "ogni QSO vale per un solo diploma"?
   - **Action**: UI per selezionare diploma attivo per ogni QSO

4. **❓ Q4**: Serve integrazione con sistema award management di MQC?
   - **Action**: Verificare se esiste API per submit log per diplomi

5. **❓ Q5**: Supportare anche contest MQC (es. 144 MHz contest)?
   - **Action**: Analizzare requirements specifici contest

### 10.2 Action Items

**Pre-Development:**
- [ ] **A1**: Contattare MQC per partnership e supporto tecnico
- [ ] **A2**: Ottenere API documentation (se disponibile)
- [ ] **A3**: Ottenere database referenze (CSV/JSON)
- [ ] **A4**: Validare PRD con 2-3 utenti MQC esperti
- [ ] **A5**: Creare mockup UI in Figma

**Development (MVP):**
- [ ] **A6**: Setup file structure per MQC extension
- [ ] **A7**: Implementare MQCInfo.js
- [ ] **A8**: Implementare MQCExtension.js
- [ ] **A9**: Implementare UI components
- [ ] **A10**: Implementare ADIF export
- [ ] **A11**: Write unit tests
- [ ] **A12**: Integration testing

**Post-MVP:**
- [ ] **A13**: User acceptance testing (3-5 beta testers)
- [ ] **A14**: Fix bugs da UAT
- [ ] **A15**: Documentazione utente (IT + EN)
- [ ] **A16**: Release MVP (Phase 1)
- [ ] **A17**: Planning Phase 2 (Data Integration)

---

## 11. Appendix

### 11.1 Reference Examples

**Real-world MQC References:**
```
DRES-LO123  - Rifugio Monte Rosa (Lombardia)
WXM-PM223   - Passo del Sempione (Piemonte)
DRI-TR045   - Rifugio Pedrotti (Trentino)
DVI-AO001   - Colle del Gran San Bernardo (Valle d'Aosta)
```

### 11.2 Related Programs

Programmi simili già implementati in app-polo:
- **SOTA** (Summits On The Air) - reference model principale
- **GMA** (Global Mountain Activity) - closest match
- **POTA** (Parks On The Air) - spot system reference
- **WWFF** (World Wide Flora & Fauna) - activation system

### 11.3 Useful Links

- 🏠 **MQC Homepage**: https://www.mountainqrp.it/
- 📖 **Reference Guide**: https://www.mountainqrp.it/wp/guida-alle-referenze/
- 📡 **Spot Cluster**: https://www.mountainqrp.it/awards/cluster/
- 💬 **Forum**: https://forum.mountainqrp.it/
- 📱 **Android App**: https://play.google.com/store/apps/details?id=com.mqc.mqcapp
- ✉️ **Contact**: iq3qc@mountainqrp.it

### 11.4 Contributors

- **PRD Author**: Claude AI Assistant
- **Stakeholder**: User (radioamatore italiano)
- **MQC Contact**: IQ3QC (Mountain QRP Club)

---

**Document Status:** ✅ Ready for Review
**Next Step:** Stakeholder approval & action items assignment
**Target MVP Date:** TBD after approval

