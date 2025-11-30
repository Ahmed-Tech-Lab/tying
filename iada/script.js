// Simple form handling that saves submitted entries in AppointmentStore (main.js)
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('appointment-form');
  const message = document.getElementById('message');
  // in-memory JS list for entries (accessible globally for debugging)
  const jsEntries = [];
  window.jsEntries = jsEntries;

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? '#d04545' : '#0b74ef';
    setTimeout(() => { message.textContent = ''; }, 4000);
  }

  // TXT editing UI & logic
  const openTxtBtn = document.getElementById('open-txt');
  const closeTxtBtn = document.getElementById('close-txt');
  const uploadedTxtDiv = document.getElementById('uploaded-txt');
  const txtEditor = document.getElementById('txt-editor');
  const saveTxtBtn = document.getElementById('save-txt');
  let txtFileHandle = null;
  let isTxtOpen = false; // keep the file open until the user closes the page or hits Close

  // Re-open txt file for in-place editing
  if (openTxtBtn) {
    openTxtBtn.addEventListener('click', async () => {
      if (!window.showOpenFilePicker) {
        showMessage('Your browser does not support file editing. Use Chrome/Edge to edit files in place.', true);
        return;
      }
      try {
        const [handle] = await window.showOpenFilePicker({
          types: [{ description: 'Text files', accept: { 'text/plain': ['.txt'] } }],
          multiple: false,
        });
        txtFileHandle = handle;
        const file = await handle.getFile();
        // Show filename with a small 'file opened' badge next to it and an extra line below
        uploadedTxtDiv.innerHTML = `
          <div><span class="file-name">${file.name}</span> <span class="txt-status">file opened</span></div>
          <div class="opend-msg">you opened file — remains open until you close the site</div>
        `;
        // Also briefly show the message for user feedback
        showMessage('File opened', false);
        // load contents
        try {
          const text = await file.text();
          txtEditor.value = text;
          txtEditor.style.display = 'block';
          saveTxtBtn.style.display = 'inline-block';
          saveTxtBtn.disabled = false;
          isTxtOpen = true;
        } catch (err) {
          // ignore
        }
      } catch (err) {
        // ignore or user cancelled
      }
    });
  }

  if (closeTxtBtn) {
    closeTxtBtn.addEventListener('click', () => {
      txtFileHandle = null;
      isTxtOpen = false;
      if (uploadedTxtDiv) uploadedTxtDiv.textContent = '';
      if (txtEditor) { txtEditor.value = ''; txtEditor.style.display = 'none'; }
      if (saveTxtBtn) { saveTxtBtn.style.display = 'none'; saveTxtBtn.disabled = true; }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const doctor = form.doctor.value.trim();
    const priceRaw = form.price.value;
    const price = Number(priceRaw);
    if (!name || !phone || !doctor) { showMessage('Please fill all fields', true); return; }
    if (isNaN(price) || price < 0) { showMessage('Please enter a valid price', true); return; }

    const entry = {
      Name: name,
      Phone: phone,
      Doctor: doctor,
      Price: Number(price).toFixed(2),
      Date: new Date().toLocaleString(),
    };

    try {
      // push into the in-memory JS list
      jsEntries.push(entry);
      // persist in AppointmentStore (main.js) if available
      if (window.AppointmentStore && typeof window.AppointmentStore.add === 'function') {
        window.AppointmentStore.add(entry);
      } else {
        // Fallback: try to store in localStorage directly
        const key = 'appointments_v1';
        const entries = JSON.parse(localStorage.getItem(key) || '[]');
        entries.push(entry);
        localStorage.setItem(key, JSON.stringify(entries));
      }
      // If a text file handle is present, append this entry to the text file
      if (txtFileHandle) {
        try {
          const file = await txtFileHandle.getFile();
          const existing = await file.text();
          const newLine = `${entry.Name},${entry.Phone},${entry.Doctor},${entry.Price},${entry.Date}\n`;
          const contentToWrite = existing + newLine;
          const writable = await txtFileHandle.createWritable();
          await writable.write(contentToWrite);
          await writable.close();
          // update editor value if visible
          if (txtEditor) txtEditor.value = contentToWrite;
          // leave isTxtOpen true so further edits are allowed without re-opening
          isTxtOpen = true;
        } catch (err) {
          console.error('Failed to write to txt file', err);
          // Keep silent on success but notify on failure
          showMessage('Failed to update text file', true);
        }
      }
      // Attempt to send entry email via serverless function (Netlify functions)
      try {
        const resp = await fetch('/.netlify/functions/send-appointment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entry),
        });
        if (resp.ok) {
          showMessage('Entry saved and email sent successfully');
        } else {
          const body = await resp.text();
          console.warn('Failed to send email', resp.status, body);
          showMessage('Entry saved. Email sending failed (check server logs)', true);
        }
      } catch (err) {
        console.warn('Send request failed', err);
        showMessage('Entry saved. Email sending failed (network error)', true);
      }
    } catch (err) {
      console.error(err);
      showMessage('Failed to save entry', true);
    }
    form.reset();
  });

  // Save button writes the editor content to the file without appending
  if (saveTxtBtn) {
    saveTxtBtn.addEventListener('click', async () => {
      if (!txtFileHandle) { showMessage('No file opened for editing', true); return; }
      try {
        const text = txtEditor ? txtEditor.value : '';
        const writable = await txtFileHandle.createWritable();
        await writable.write(text);
        await writable.close();
        // Keep success silent by design per your earlier request
      } catch (err) {
        console.error('Failed to save txt file', err);
        showMessage('Failed to save text file', true);
      }
    });
    // Keep Save hidden until a file is open
    saveTxtBtn.style.display = 'none';
    saveTxtBtn.disabled = true;
  }
});
