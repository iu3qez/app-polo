# MQC (Mountain QRP Club) Award Extension

Estensione per il supporto del **Mountain QRP Club Award** nell'app app-polo.

---

## 📋 Overview

**MQC Award** - Diploma unificato dal 2026 (Mountain QRP Club)
- Attivazioni QRP (max 5W) da montagne italiane
- Referenze legacy (WXM-*, DVI-*, DRI-*, DRES-*) restano valide
- Nuove referenze: campo libero
- **Modalità Portable**: Attivazione con solo grid locator

**Reference Format:** Flessibile (legacy, new format, or grid)
**Examples:** `DRES-LO123` (legacy), `MQC-001` (new), `JN45mp` (portable)

**Website:** https://www.mountainqrp.it/
**Contact:** iq3qc@mountainqrp.it

---

## 🚀 Implementation Status

### ✅ Phase 1 - MVP COMPLETED! 🎉

**Commit:** `029846c` | **Date:** 2025-11-18

**Implemented Components:**
- [x] **MQCInfo.js** - Metadata with unified award, permissive regex
- [x] **MQCExtension.js** - Core extension with ADIF export
- [x] **MQCActivityOptions.jsx** - Portable mode grid input UI
- [x] **MQCLoggingControl.jsx** - QSO logging (activator + hunter)
- [x] **MQCInput.jsx** - Reference input component
- [x] **MQCListItem.jsx** - Reference display component
- [x] **Registered in loadExtensions.js**

**MVP Features:**
- ✅ **Portable mode**: Grid locator as activation ref (e.g., `JN45mp`)
- ✅ **ADIF export**: `MY_SIG=MQC`, `MY_SIG_INFO=<grid or ref>`
- ✅ **Activator mode**: R2R support (optional)
- ✅ **Hunter mode**: Enter their MQC ref
- ✅ **QRP warning**: 5W max reminder
- ✅ **Permissive validation**: `/^[A-Z0-9-]{3,20}$/i` (accepts legacy, new, grid)

**Ready for testing!** 🚀

### ⏳ TODO - Testing & Feedback

#### Immediate Next Steps
- [ ] Enable extension in app settings
- [ ] Test portable activation workflow
- [ ] Test hunter mode logging
- [ ] Validate ADIF export fields
- [ ] User acceptance testing (3-5 operators)
- [ ] Collect feedback for Phase 2

#### Phase 2 - Data Integration
- [ ] **MQCDataFile.js** - Database management
- [ ] CSV data acquisition
- [ ] Reference lookup functions
- [ ] Autocomplete
- [ ] Map view

#### Phase 3 - Spot Integration
- [ ] **MQCPostSelfSpot.js** - Self-spotting
- [ ] **MQCPostOtherSpot.js** - Spot others
- [ ] **MQCPostSpotAPI.js** - API calls
- [ ] **MQCSpotsFetch.js** - Fetch spots
- [ ] ⚠️ **BLOCKER**: API documentation from MQC

#### Phase 4 - Advanced Features
- [ ] Statistics screen
- [ ] Achievement badges
- [ ] Multi-language support
- [ ] Advanced analytics

---

## 📁 File Structure

```
src/extensions/activities/mqc/
├── README.md                     ✅ This file
├── MQCInfo.js                    ✅ Metadata & config
├── MQCExtension.js               ✅ Main extension (skeleton)
│
├── MQCActivityOptions.jsx        ⏳ TODO: Activity setup UI
├── MQCLoggingControl.jsx         ⏳ TODO: Activator logging
├── MQCHunterLoggingControl.jsx   ⏳ TODO: Hunter logging
├── MQCInput.jsx                  ⏳ TODO: Input component
├── MQCListItem.jsx               ⏳ TODO: List item display
│
├── MQCDataFile.js                🔮 Phase 2
├── MQCPostSelfSpot.js            🔮 Phase 3
├── MQCPostOtherSpot.js           🔮 Phase 3
├── MQCPostSpotAPI.js             🔮 Phase 3
└── MQCSpotsFetch.js              🔮 Phase 3
```

---

## 🛠️ Development Guide

### Prerequisites

1. **Familiarize with GMA extension** (reference implementation):
   ```bash
   ls -la src/extensions/activities/gma/
   ```

2. **Review extension architecture**:
   ```bash
   cat src/extensions/README.md
   ```

3. **Study reference tools** (`findRef`, `filterRefs`, `replaceRefs`, `refsToString`, `stringToRefs`
   now live in the `@ham2k/lib-qson-tools` package, no longer in `src/tools/refTools.js`):
   ```bash
   cat node_modules/@ham2k/lib-qson-tools/README.md
   ```

### Getting Started

#### Step 1: Register Extension

Edit `src/extensions/loadExtensions.js`:

```javascript
// Import MQC extension
import MQCExtension from './activities/mqc/MQCExtension'

// Register in extensions array
const extensions = [
  // ... other extensions
  MQCExtension,
  // ...
]
```

#### Step 2: Enable in Settings

1. Launch app
2. Navigate to Settings → Activities
3. Enable "Mountain QRP Club"
4. Confirm activation

#### Step 3: Test Basic Functionality

1. Create new operation
2. Add MQC activity
3. Try to add a reference (manual entry)
4. Verify extension loads without errors

### Development Workflow

```bash
# 1. Create feature branch
git checkout -b feature/mqc-extension-mvp

# 2. Implement components (see task list below)
# ...

# 3. Run tests
npm test src/extensions/activities/mqc/

# 4. Manual testing on device/emulator
npm run android  # or npm run ios

# 5. Commit changes
git add .
git commit -m "feat(mqc): implement [component name]"

# 6. Push and create PR
git push origin feature/mqc-extension-mvp
```

---

## 📝 Task Checklist (Phase 1 MVP)

Use this checklist to track your progress:

### Core Files
- [x] Create `MQCInfo.js` with metadata
- [x] Create `MQCExtension.js` skeleton
- [ ] Register extension in `loadExtensions.js`
- [ ] Test extension activation

### UI Components
- [ ] Implement `MQCActivityOptions.jsx`
  - [ ] Diploma type selector (WXM/DVI/DRI/DRES)
  - [ ] Manual reference entry form
  - [ ] Reference validation
  - [ ] QRP warning message
  - [ ] Reference list display
- [ ] Implement `MQCInput.jsx`
  - [ ] Text input with validation
  - [ ] Real-time format checking
  - [ ] Error messages
- [ ] Implement `MQCLoggingControl.jsx` (activator mode)
  - [ ] Display active reference (read-only)
  - [ ] Optional input for S2S contact
- [ ] Implement `MQCHunterLoggingControl.jsx` (hunter mode)
  - [ ] Input for their MQC reference
  - [ ] Validation
- [ ] Implement `MQCListItem.jsx`
  - [ ] Display MQC badge
  - [ ] Show reference and name
  - [ ] R2R indicator
  - [ ] QRP indicator

### ADIF Export
- [ ] Test `adifFieldsForOneQSO()` function
  - [ ] MY_SIG / MY_SIG_INFO for activations
  - [ ] SIG / SIG_INFO for hunting
  - [ ] Multiple references
- [ ] Test ADIF export with real QSOs
- [ ] Test ADIF import compatibility

### Testing
- [ ] Write unit tests for `MQCInfo.js`
- [ ] Write unit tests for reference validation
- [ ] Write unit tests for ADIF export
- [ ] Integration test: Add MQC to operation
- [ ] Integration test: Log activator QSO
- [ ] Integration test: Log hunter QSO
- [ ] Integration test: R2R QSO
- [ ] Manual testing on Android
- [ ] Manual testing on iOS

### Documentation
- [ ] Update this README with implementation notes
- [ ] Write user guide (Italian)
- [ ] Write user guide (English)
- [ ] Create demo video

### Release
- [ ] Code review
- [ ] UAT with 3-5 beta testers
- [ ] Fix UAT issues
- [ ] Merge to main
- [ ] Deploy
- [ ] Announce on MQC forum

---

## 🔧 Reference Implementation: GMA

The MQC extension is based on the **GMA (Global Mountain Activity)** implementation.
When in doubt, refer to GMA code:

```bash
# Study GMA files
cat src/extensions/activities/gma/GMAInfo.js
cat src/extensions/activities/gma/GMAExtension.js
cat src/extensions/activities/gma/GMAActivityOptions.jsx
cat src/extensions/activities/gma/GMALoggingControl.jsx
```

**Key similarities:**
- Mountain-based references
- Activation vs hunting modes
- Database with geographic data
- Spot system integration

**Key differences:**
- MQC has 4 diplomas (not just one)
- Different reference format (`DRES-LO123` vs `I/LO-123`)
- QRP requirement (max 5W)
- Italian-specific regions

---

## 📚 API Reference

### MQCInfo.js Exports

```javascript
import { Info, parseMQCReference, isValidMQCReference } from './MQCInfo'

// Metadata object
Info.key              // 'mqc'
Info.name             // 'Mountain QRP Club'
Info.referenceRegex   // Validation regex
Info.diplomas         // Object with diploma details
Info.regionCodes      // Italian region codes

// Utility functions
parseMQCReference('DRES-LO123')
// Returns: { full, diploma, region, number, diplomaName, regionName, color }

isValidMQCReference('DRES-LO123')  // true
isValidMQCReference('INVALID')     // false
```

### Reference Object Structure

```javascript
{
  type: 'mqcActivation',      // or 'mqc' for hunting
  ref: 'DRES-LO123',          // Reference code
  name: 'Rifugio Monte Rosa', // Optional: Reference name
  diploma: 'DRES',            // Diploma type
  region: 'LO',               // Region code
  regionName: 'Lombardia',    // Full region name
  lat: 45.9234,               // Latitude (Phase 2)
  lon: 7.8765,                // Longitude (Phase 2)
  grid: 'JN45MP',             // Maidenhead locator (Phase 2)
  altitude: 2850,             // Meters (Phase 2)
  label: 'MQC DRES-LO123: Rifugio Monte Rosa',
  shortLabel: 'MQC DRES-LO123'
}
```

---

## 🧪 Testing

### Unit Tests

```bash
# Run unit tests
npm test src/extensions/activities/mqc/

# Run specific test file
npm test src/extensions/activities/mqc/MQCInfo.test.js
```

### Manual Testing Checklist

1. **Installation**
   - [ ] Extension shows in activity list
   - [ ] Can be enabled/disabled
   - [ ] No console errors on activation

2. **Reference Entry**
   - [ ] Can add valid reference (DRES-LO123)
   - [ ] Invalid format shows error
   - [ ] Can add multiple references
   - [ ] Can remove reference

3. **Activator Mode**
   - [ ] Active reference displays correctly
   - [ ] Can log QSO
   - [ ] ADIF export has MY_SIG/MY_SIG_INFO

4. **Hunter Mode**
   - [ ] Can enter their reference
   - [ ] Validation works
   - [ ] ADIF export has SIG/SIG_INFO

5. **R2R (Reference-to-Reference)**
   - [ ] Both references in ADIF
   - [ ] Visual indicator shows R2R
   - [ ] Correctly logged

---

## 📖 Resources

### MQC Official
- **Website**: https://www.mountainqrp.it/
- **Forum**: https://forum.mountainqrp.it/
- **Spot Cluster**: https://www.mountainqrp.it/awards/cluster/
- **Reference Guide**: https://www.mountainqrp.it/wp/guida-alle-referenze/
- **Contact**: iq3qc@mountainqrp.it

### Documentation
- **PRD**: `/docs/MQC_Award_PRD.md`
- **Tasks**: `/docs/MQC_Award_Implementation_Tasks.md`
- **Brainstorming**: `/docs/MQC_Award_Brainstorming_Summary.md`

### ADIF Standard
- **ADIF Spec**: https://adif.org/
- **SIG/MY_SIG Fields**: Used for special interest groups like MQC

### Similar Extensions
- **GMA**: `/src/extensions/activities/gma/` (best reference)
- **POTA**: `/src/extensions/activities/pota/` (for spot system)
- **Custom**: `/src/extensions/activities/custom/` (minimal skeleton)

---

## 🐛 Troubleshooting

### Extension not showing in activity list
- Check `loadExtensions.js` registration
- Verify no syntax errors in `MQCExtension.js`
- Restart app after code changes

### References not validating
- Check `Info.referenceRegex` pattern
- Test with known valid references (DRES-LO123, WXM-PM456)
- Verify case-insensitive flag (/i)

### ADIF export missing MQC fields
- Check `adifFieldsForOneQSO()` implementation
- Verify operation has correct reference type
- Use ADIF validator tool to check output

### UI components not rendering
- Check import statements
- Verify component exports (default vs named)
- Check for missing dependencies

---

## 💡 Tips & Best Practices

1. **Start Simple**: Get MVP working first, add features later
2. **Copy from GMA**: When in doubt, copy structure from GMA and adapt
3. **Test Often**: Test after each component implementation
4. **Real Data**: Test with real MQC references from the website
5. **User Feedback**: Show to MQC users early for validation
6. **Document**: Update this README as you implement

---

## 🤝 Contributing

### Before Starting
1. Read the PRD (`/docs/MQC_Award_PRD.md`)
2. Review implementation tasks (`/docs/MQC_Award_Implementation_Tasks.md`)
3. Familiarize with GMA extension code
4. Join MQC forum for questions

### Code Style
- Follow existing app-polo conventions
- Use ESLint/Prettier
- Write clear comments
- Keep components small and focused

### Pull Request Process
1. Create feature branch from `main`
2. Implement feature with tests
3. Update documentation
4. Request code review
5. Address feedback
6. Merge when approved

---

## 📞 Contact & Support

- **Developer Questions**: Open issue on GitHub
- **MQC Program Questions**: iq3qc@mountainqrp.it
- **User Support**: [Forum link when available]

---

## 📄 License

Same license as parent app-polo project.

---

**Last Updated:** 2025-11-18
**Phase:** 1 (MVP) - In Development
**Status:** 🚧 Work in Progress

