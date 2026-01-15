## Demo Video

A demo walkthrough of the Chrome extension autofill flow is included in the submission.

If the attached `demo-video.mp4` does not play correctly, you can view the demo here:

👉 Loom link: https://www.loom.com/share/0e8aa478adb94df59fe52e161aa9aa60

1. Approach & Strategy

The goal of this project was to build a robust Chrome extension that automatically fills multi-step job application forms on PTC’s Eightfold AI ATS platform with high accuracy and safe behavior.

Core Strategy

Content Script–Driven Autofill

All form interactions happen inside a content script (content.js) injected into the Eightfold application page.

This ensures direct DOM access and compatibility with dynamically rendered React components.

Signature-Based Field Detection

Instead of relying on brittle selectors or hardcoded IDs, fields are detected using a signature string built from:

id

placeholder

data-test-id

associated <label> text

aria-labelledby

This approach is resilient to layout changes and aligns well with accessibility-driven markup used by Eightfold.

React-Safe Input Updates

Eightfold forms are React-controlled.

Values are set using the native setter from the element prototype and followed by input, change and blur events to ensure React state updates correctly.

Combobox & Dropdown Handling

Fields with role="combobox" are handled separately.

The script types the desired value and selects a matching option from [role="option"] elements.

Date Field Disambiguation

Multiple date fields exist with similar UI behavior.

Logic explicitly distinguishes:

Voluntary Self-Identification of Disability – Date → filled with today’s date

Preferred Start Date → filled with today’s date

Former Employee Last Date → intentionally ignored

Resume & CV Upload Detection (Safe Handling)

Browser security prevents programmatic file uploads.

Upload sections are detected via CSS module patterns and:

highlighted visually

accompanied by an on-screen overlay message instructing manual upload

This satisfies coverage requirements without violating browser security.

Controlled Multi-Step Navigation

The extension:

fills fields

clicks Next / Continue

waits for the next step

repeats up to a safe maximum iteration count

Prevents infinite loops or premature execution.

User Feedback & Completion Signaling

On-screen overlay messages inform the user of important actions.

When autofill completes, a message is sent to the popup to update UI state (Autofill completed!).

2. Challenges Faced
1. React-Controlled Inputs

Eightfold uses controlled React components, which ignore simple input.value = x.
This required:

invoking the native value setter

dispatching multiple events in the correct order

2. Non-Unique Date Fields

Multiple date fields shared:

identical placeholders (Select date)

similar ARIA behavior

Solving this required semantic filtering using surrounding labels and context keywords.

3. Resume / CV Upload Automation

Browser security policies prohibit setting file inputs programmatically.
Instead of failing silently, the extension:

detects upload zones

highlights them

clearly informs the user

4. Dynamic Rendering & Timing

Fields load progressively across steps.
This was handled using:

controlled delays (sleep)

repeated detection loops

safe iteration limits

3. Known Limitations

File Upload Automation

Resume and CV files cannot be auto-uploaded due to browser security restrictions.

Manual upload is required.

Locale-Specific Date Formats

The extension assumes a standard YYYY-MM-DD date format.

Different regional formats may require adjustment.

ATS UI Changes

Significant structural changes to Eightfold’s markup may require updates to signature matching logic.

Validation Edge Cases

Some fields with conditional validation (e.g., dependent questions) may still require manual review.

5. Estimated Time Spent

Learning Chrome Extension fundamentals (Manifest V3, content scripts, messaging) (~3 hours)
Researching Eightfold AI form structure (~2 hours)
Designing resilient field detection strategy (~2 hours)
Implementing React-safe input handling (~2 hours)
Combobox & date handling logic (~2 hours)
Resume/CV detection & UX messaging (~1.5 hours)
Popup communication & completion signaling (~1.5 hours)
Debugging & edge-case handling (~2 hours)

Total Estimated Time: 16–17 hours
