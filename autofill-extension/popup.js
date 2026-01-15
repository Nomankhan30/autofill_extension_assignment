// document.addEventListener('DOMContentLoaded', async () => {
//   const fillButton = document.getElementById('fillButton');
//   const statusDiv = document.getElementById('status');
//   const progressDiv = document.getElementById('progress');

//   // Check if we're on the right page
//   const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
//   if (!tab.url || !tab.url.includes('ptc.eightfold.ai/careers/apply')) {
//     statusDiv.className = 'status error';
//     statusDiv.textContent = 'Please navigate to a PTC job application page';
//     fillButton.disabled = true;
//     return;
//   }

//   fillButton.addEventListener('click', async () => {
//     fillButton.disabled = true;
//     statusDiv.className = 'status working';
//     statusDiv.textContent = 'Autofilling form...';
//     progressDiv.className = 'progress show';
//     progressDiv.textContent = 'Starting autofill process...';

//     try {
//       // Send message to content script to start autofill
//       await chrome.tabs.sendMessage(tab.id, { action: 'startAutofill' });
      
//       // Listen for progress updates
//       chrome.runtime.onMessage.addListener((message) => {
//         if (message.action === 'progress') {
//           progressDiv.textContent = message.text;
//         } else if (message.action === 'complete') {
//           statusDiv.className = 'status ready';
//           console.log("yup autofill completed")
//           statusDiv.textContent = 'Autofill completed!';
//           progressDiv.textContent = message.text;
//           setTimeout(() => {
//             fillButton.disabled = false;
//             fillButton.textContent = 'Fill Again';
//           }, 2000);
//         } else if (message.action === 'error') {
//           console.log("this part just ran")
//             statusDiv.className = 'status error';
//           statusDiv.textContent = 'Error occurred';
//           progressDiv.textContent = message.text;
//           fillButton.disabled = false;
//         }
//       });
//     } catch (error) {
//       statusDiv.className = 'status error';
//       statusDiv.textContent = 'Error: ' + error.message;
//       fillButton.disabled = false;
//     }
//   });
// });


// // new code

document.addEventListener('DOMContentLoaded', async () => {
  const fillButton = document.getElementById('fillButton');
  const statusDiv = document.getElementById('status');
  const progressDiv = document.getElementById('progress');

  // Check if we're on the right page
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab.url || !tab.url.includes('ptc.eightfold.ai/careers/apply')) {
    statusDiv.className = 'status error';
    statusDiv.textContent = 'Please navigate to a PTC job application page';
    fillButton.disabled = true;
    return;
  }

  fillButton.addEventListener('click', async () => {
    fillButton.disabled = true;
    statusDiv.className = 'status working';
    statusDiv.textContent = 'Autofilling form...';
    progressDiv.className = 'progress show';
    progressDiv.textContent = 'Starting autofill process...';

    try {
      // Send message to content script to start autofill
      await chrome.tabs.sendMessage(tab.id, { action: 'startAutofill' });
      
      // Listen for progress updates from content script
      const messageListener = (message) => {
        if (message.action === 'progress') {
          progressDiv.textContent = message.text;
        } 
        else if (message.action === 'complete') {
          statusDiv.className = 'status ready';
          statusDiv.textContent = 'Autofill completed! ✅';
          progressDiv.textContent = message.text;
          setTimeout(() => {
            fillButton.disabled = false;
            fillButton.textContent = 'Fill Again';
          }, 2000);

          // Remove listener after completion to avoid duplicate messages
          chrome.runtime.onMessage.removeListener(messageListener);
        } 
        else if (message.action === 'error') {
          statusDiv.className = 'status error';
          statusDiv.textContent = 'Error occurred';
          progressDiv.textContent = message.text;
          fillButton.disabled = false;

          chrome.runtime.onMessage.removeListener(messageListener);
        }
      };

      chrome.runtime.onMessage.addListener(messageListener);

    } catch (error) {
      statusDiv.className = 'status error';
      statusDiv.textContent = 'Error: ' + error.message;
      fillButton.disabled = false;
    }
  });
});

