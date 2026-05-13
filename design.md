# MedBridge — App Interface Design

## Overview
MedBridge is an offline-first, multilingual medical triage app designed for community health workers (CHWs) operating in remote areas with limited or no internet connectivity. The app enables CHWs to photograph skin conditions, wounds, and other visible symptoms, receive triage assessments, and get treatment guidance — all powered by Gemma 4 running on-device.

---

## Screen List

### 1. Home Dashboard
The primary landing screen after launch. Shows a quick-action panel and recent case history.

### 2. New Assessment (Camera Capture)
Full-screen camera view for capturing patient symptoms. Includes photo capture, gallery import, and voice note recording.

### 3. Patient Info Form
Simple form to record basic patient details before diagnosis: age, sex, symptom duration, affected area, and optional notes.

### 4. Diagnosis Results
Displays the triage assessment with condition identification, severity level, recommended actions, and treatment guidance in the selected language.

### 5. Case History
Scrollable list of all past assessments stored locally. Each entry shows patient summary, date, condition, and severity badge.

### 6. Case Detail
Full detail view of a past case including all photos, diagnosis, treatment notes, and follow-up status.

### 7. Settings
Language selection (140+ languages), offline model management, data export, and app preferences.

### 8. Language Selector
Dedicated screen/modal for choosing the interface and diagnosis language from 140+ supported languages.

---

## Primary Content and Functionality

### Home Dashboard
- **Hero card**: "New Assessment" large tap target with camera icon
- **Quick stats row**: Total cases today, pending follow-ups, critical alerts
- **Recent cases list**: Last 5 assessments with thumbnail, condition name, severity badge, date
- **Offline indicator**: Persistent banner showing offline/online status
- **Language badge**: Current language displayed in top-right corner

### New Assessment (Camera Capture)
- **Camera viewfinder**: Full-screen with overlay guide frame
- **Capture button**: Large circular shutter button at bottom center
- **Gallery button**: Bottom-left to import from photo library
- **Flash toggle**: Top-right
- **Voice note button**: Bottom-right to record verbal symptom description
- **Guidance text**: "Center the affected area within the frame"

### Patient Info Form
- **Age input**: Number picker (0-120)
- **Sex selector**: Male / Female / Other toggle
- **Symptom duration**: Dropdown (< 1 day, 1-3 days, 1 week, 2+ weeks, 1+ month)
- **Body area selector**: Visual body map or dropdown (Head, Torso, Arms, Legs, Hands, Feet)
- **Additional notes**: Free text field
- **Captured photo thumbnail**: Preview of the photo taken
- **"Analyze" button**: Primary action to submit for on-device diagnosis

### Diagnosis Results
- **Condition name**: Large bold text (e.g., "Suspected Fungal Infection")
- **Confidence indicator**: High / Medium / Low with color coding
- **Severity badge**: Green (Mild), Yellow (Moderate), Red (Severe), Purple (Critical/Refer)
- **Description**: 2-3 sentence explanation of the condition
- **Recommended actions**: Numbered list of treatment steps
- **Referral alert**: If severe, prominent "REFER TO CLINIC" banner with red background
- **Save case button**: Store to local history
- **Share button**: Export case summary as text/PDF

### Case History
- **Search bar**: Filter by patient name or condition
- **Filter chips**: All, Today, This Week, Critical, Pending Follow-up
- **Case cards**: Each shows photo thumbnail, condition, severity badge, date, patient age/sex
- **Pull-to-refresh**: Reload list
- **Export button**: Export all cases as CSV

### Settings
- **Language section**: Current language with "Change" button
- **Model section**: Gemma 4 model status (downloaded, size, version)
- **Data section**: Total cases stored, storage used, export/clear options
- **About section**: App version, credits, medical disclaimer

---

## Key User Flows

### Flow 1: New Patient Assessment
1. User taps "New Assessment" on Home Dashboard
2. Camera screen opens with guide overlay
3. User captures photo of affected area (or imports from gallery)
4. Patient Info Form appears with photo preview
5. User fills in age, sex, duration, body area
6. User taps "Analyze"
7. Loading screen with progress indicator (1-3 seconds on-device)
8. Diagnosis Results screen appears with condition, severity, and treatment
9. User taps "Save Case" to store locally
10. Returns to Home Dashboard with updated recent cases

### Flow 2: Review Past Case
1. User taps "History" tab on bottom navigation
2. Case History list loads from local storage
3. User taps a case card
4. Case Detail screen shows full diagnosis, photos, and notes
5. User can mark follow-up status or add notes

### Flow 3: Change Language
1. User taps language badge on Home or goes to Settings
2. Language Selector opens with search and popular languages
3. User selects new language (e.g., Swahili, Hindi, French)
4. All interface text and future diagnoses switch to selected language
5. Confirmation toast appears

### Flow 4: Critical Referral
1. During diagnosis, if severity is Critical
2. Red "REFER TO CLINIC IMMEDIATELY" banner appears
3. Emergency guidance steps are highlighted
4. Option to share case summary with nearest clinic contact

---

## Color Choices

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| primary | #0066CC | #4DA3FF | Main brand blue — trust, medical, professional |
| background | #F8FAFB | #0F1419 | Clean clinical white / dark mode |
| surface | #FFFFFF | #1A2028 | Cards and elevated surfaces |
| foreground | #1A2028 | #E8ECF0 | Primary text |
| muted | #6B7B8D | #8899AA | Secondary text |
| border | #E2E8F0 | #2A3544 | Dividers |
| success | #00A86B | #00D68F | Mild severity, positive outcomes |
| warning | #E6A800 | #FFD000 | Moderate severity |
| error | #CC3333 | #FF5555 | Severe/critical, referral alerts |
| accent | #7C3AED | #A78BFA | Critical/refer badge, special highlights |

### Design Rationale
- **Blue primary**: Universally associated with healthcare, trust, and professionalism
- **High contrast**: Essential for outdoor use in bright sunlight (CHWs work in fields)
- **Large touch targets**: Minimum 48px, designed for one-handed use with gloves
- **Bold severity colors**: Instantly recognizable triage levels (green/yellow/red/purple)

---

## Navigation Structure

**Bottom Tab Bar (4 tabs):**
1. **Home** — Dashboard with quick actions and recent cases
2. **Assess** — Direct camera capture shortcut
3. **History** — All past cases
4. **Settings** — Language, model, data management

---

## Typography
- **Headings**: System font, bold, 24-32px
- **Body**: System font, regular, 16-18px (larger for readability in field conditions)
- **Labels**: System font, medium, 14px
- **Minimum text size**: 14px (accessibility for outdoor use)

---

## Accessibility
- All text meets WCAG AA contrast ratio (4.5:1 minimum)
- Touch targets minimum 48x48px
- Voice input support for illiterate health workers
- Offline-first: all core features work without internet
- Low storage footprint: designed for budget Android devices
