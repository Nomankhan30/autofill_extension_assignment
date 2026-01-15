console.log("PTC Eightfold Autofill Loaded");

// ---------- DATA ----------
const testData = {
  resumeUrl: "https://example.com/resume.pdf",
  firstName: "John",
  lastName: "Doe",
  fullName: "John Michael Doe",
  email: "john.doe@example.com",
  phoneNumber: "5551234567",
  howDidYouHear: "LinkedIn",
  disabilityStatus: "No",
  veteranStatus: "I am not a protected veteran",
  willingToRelocate: "Yes",
  desiredSalary: "150000",
  remoteWorkPreference: "Hybrid",
  authorizedToWork: "Yes",
  requireSponsorship: "No",
  address: {
    street: "123 Main Street",
    city: "San Francisco",
    state: "California",
    zip: "94101",
    country: "United States"
  },
  today: "2025-01-08"
};

// ---------- UTILS ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));

function reactSetValue(el, value) {
  const setter = Object.getOwnPropertyDescriptor(el.__proto__, "value").set;
  setter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new Event("blur", { bubbles: true }));
}

function getLabelText(el) {
  if (el.labels && el.labels.length) return el.labels[0].innerText.toLowerCase();
  if (el.id) {
    const label = document.querySelector(`label[for="${el.id}"]`);
    if (label) return label.innerText.toLowerCase();
  }
  const aria = el.getAttribute("aria-labelledby");
  if (aria) {
    const lbl = document.getElementById(aria);
    if (lbl) return lbl.innerText.toLowerCase();
  }
  return "";
}

// ---------- OVERLAY ----------
function showOverlayMessage(text) {
  let overlay = document.getElementById("autofill-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "autofill-overlay";
    overlay.style.position = "fixed";
    overlay.style.bottom = "20px";
    overlay.style.right = "20px";
    overlay.style.background = "#111";
    overlay.style.color = "#fff";
    overlay.style.padding = "12px 16px";
    overlay.style.borderRadius = "8px";
    overlay.style.fontSize = "14px";
    overlay.style.zIndex = "99999";
    overlay.style.maxWidth = "340px";
    document.body.appendChild(overlay);
  }
  overlay.innerText = text;
}

// ---------- RESUME + CV DETECTION ----------
let uploadWarningShown = false;

function detectResumeAndCVUpload() {
  if (uploadWarningShown) return;

  // Detect all upload containers
  const uploadContainers = document.querySelectorAll('[class*="upload-module_upload-drop-container"]');

  if (!uploadContainers || uploadContainers.length === 0) return;

  let foundResume = false;
  let foundCV = false;

  uploadContainers.forEach((el, index) => {
    // Highlight each container
    highlightUpload(el);
    // Decide if it's resume or CV by order or innerText (optional)
    if (index === 0) foundResume = true; // first container = resume
    else foundCV = true; // second container = CV
  });

  if (foundResume || foundCV) {
    let msg = "⚠ ";
    if (foundResume && foundCV) msg += "Resume & CV upload detected.";
    else if (foundResume) msg += "Resume upload detected.";
    else msg += "CV upload detected.";

    msg += " Browser security prevents auto-upload — please upload manually.";

    showOverlayMessage(msg);
    uploadWarningShown = true;
    console.log("Resume/CV upload section detected");
  }
}

function highlightUpload(el) {
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.style.outline = "3px solid red";
  el.style.borderRadius = "8px";
  el.style.outlineOffset = "4px";
}

// ---------- COMBOBOX ----------
async function fillComboBox(input, value) {
  input.focus();
  await sleep(200);
  reactSetValue(input, value);
  await sleep(400);

  const options = document.querySelectorAll('[role="option"]');
  for (const opt of options) {
    if (opt.innerText.toLowerCase().includes(value.toLowerCase())) {
      opt.click();
      return true;
    }
  }
  return false;
}

// ---------- DATE ----------
function fillDate(input, value) {
  input.focus();
  reactSetValue(input, value);
}

// ---------- MAIN FILL ----------
async function fillFields() {
  const inputs = document.querySelectorAll("input");

  for (const input of inputs) {
    const signature = `
      ${input.id}
      ${input.placeholder}
      ${input.dataset.testId || ""}
      ${getLabelText(input)}
    `.toLowerCase();

    const role = input.getAttribute("role") || "";
    const ariaPopup = input.getAttribute("aria-haspopup");
    if (
      (signature.includes("voluntary self-identification") && signature.includes("date")) ||
      signature.includes("preferred start date")
    ) {
      fillDate(input, testData.today);
    }
    //CONTACT
    else if (signature.includes("first name")) reactSetValue(input, testData.firstName);
    else if (signature.includes("last name")) reactSetValue(input, testData.lastName);
    else if (signature.includes("email")) reactSetValue(input, testData.email);
    else if (signature.includes("phone") && input.type !== "hidden") reactSetValue(input, testData.phoneNumber);

    //SOURCE
    else if (signature.includes("learn about") && role === "combobox") await fillComboBox(input, testData.howDidYouHear);

    //DISABILITY
    else if (signature.includes("cc305_name")) reactSetValue(input, testData.fullName);
    else if (signature.includes("disability") && !signature.includes("date") && role === "combobox") await fillComboBox(input, testData.disabilityStatus);
    else if (signature.includes("disability") && signature.includes("date") && role === "combobox") await fillComboBox(input, testData.today); 

    //VETERAN
    else if ((signature.includes("veteran") || (input.getAttribute("aria-labelledby") || "").includes("VEVRAA")) && role === "combobox")
      await fillComboBox(input, testData.veteranStatus);

    //RELOCATION
    else if (signature.includes("relocation") && role === "combobox") await fillComboBox(input, testData.willingToRelocate);

    //ADDRESS
    else if (signature.includes("address line 1")) reactSetValue(input, testData.address.street);
    else if (signature.includes("city")) reactSetValue(input, testData.address.city);
    else if (signature.includes("state")) reactSetValue(input, testData.address.state);
    else if (signature.includes("postal")) reactSetValue(input, testData.address.zip);
    else if (signature.includes("country") && !signature.includes("phone") && !signature.includes("code")) reactSetValue(input, testData.address.country);

    //SALARY
    else if (signature.includes("salary")) reactSetValue(input, testData.desiredSalary);

    //REMOTE
    else if (signature.includes("remote") && role === "combobox") await fillComboBox(input, testData.remoteWorkPreference);

    //AUTH
    else if (signature.includes("legally permitted") && role === "combobox") await fillComboBox(input, testData.authorizedToWork);
    else if (signature.includes("sponsorship") && role === "combobox") await fillComboBox(input, testData.requireSponsorship);

    //DATE
    //else if (signature.includes("select date") || ariaPopup === "dialog") fillDate(input, testData.today);
  }
}

// ---------- NEXT ----------
async function clickNext() {
  const buttons = [...document.querySelectorAll("button")];
  for (const btn of buttons) {
    if (btn.innerText.toLowerCase().includes("next") || btn.innerText.toLowerCase().includes("continue")) {
      btn.click();
      await sleep(2000);
      return true;
    }
  }
  return false;
}

// ---------- FLOW ----------
async function startAutofill() {
  for (let i = 0; i < 12; i++) {
    detectResumeAndCVUpload(); // SAFE: highlights resume and CV
    await fillFields();
    const moved = await clickNext();
    if (!moved) break;
  }
  console.log("Autofill completed");
  chrome.runtime.sendMessage({
    action: "complete",
    text: "Autofill finished successfully!"
  });
}

// ---------- LISTENER ----------
chrome.runtime.onMessage.addListener(msg => {
  if (msg.action === "startAutofill") startAutofill();
});