/**
 * NUCLEAR PDF Compression Logic
 * Renders every page of the PDF to a compressed image and reconstructs the document.
 * This is the only guaranteed way to achieve massive size reductions in the browser.
 */

// Initialize PDF.js worker
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
}

async function compressPDF(arrayBuffer, quality = 0.4, progressCallback, debugCallback) {
    debugCallback(`Starting Nuclear Compression (Quality: ${Math.round(quality * 100)}%)...`);
    
    if (typeof pdfjsLib === 'undefined') {
        throw new Error('PDF.js library not loaded. Please refresh the page.');
    }

    try {
        debugCallback('Loading source PDF into PDF.js...');
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        const numPages = pdf.numPages;
        debugCallback(`PDF loaded. Total pages: ${numPages}`);

        const { PDFDocument } = PDFLib;
        const outDoc = await PDFDocument.create();
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        for (let i = 1; i <= numPages; i++) {
            debugCallback(`Processing Page ${i}/${numPages}...`);
            const page = await pdf.getPage(i);
            
            // Render at a reasonable scale for 10MB target
            // Mobile/Web usually don't need more than 1.5x scale
            const viewport = page.getViewport({ scale: 1.5 });
            canvas.width = viewport.width;
            canvas.height = viewport.height;

            const renderContext = {
                canvasContext: ctx,
                viewport: viewport
            };

            await page.render(renderContext).promise;
            
            // Convert page to low-quality JPEG
            const imgData = canvas.toDataURL('image/jpeg', quality);
            const imgBytes = Uint8Array.from(atob(imgData.split(',')[1]), c => c.charCodeAt(0));
            
            // Embed and add to new PDF
            const embeddedImg = await outDoc.embedJpg(imgBytes);
            const outPage = outDoc.addPage([viewport.width, viewport.height]);
            outPage.drawImage(embeddedImg, {
                x: 0,
                y: 0,
                width: viewport.width,
                height: viewport.height
            });

            progressCallback(Math.floor((i / numPages) * 100));
        }

        debugCallback('Finalizing new PDF structure...');
        const result = await outDoc.save({ useObjectStreams: true });
        return result;

    } catch (err) {
        debugCallback(`NUCLEAR ERROR: ${err.message}`);
        throw err;
    }
}

function renderPDFTool(container) {
    // Shared with index.html or used as standalone
    container.innerHTML = `
        <div class="tool-shell">
            <div class="tool-shell-header">
                <div class="tool-shell-icon" style="background:#fff1f2;">📄</div>
                <div>
                    <h2>Extreme PDF Compressor</h2>
                    <p>Guaranteed size reduction via page-by-page rendering.</p>
                </div>
            </div>
            <div class="tool-shell-body">
                <div class="form-group" style="padding: 1rem; background: #fff1f233; border-radius: 8px; margin-bottom: 1.5rem;">
                    <label>Shrink Intensity: <span id="pdf-q-val" style="color:#e11d48; font-weight:700;">Maximum</span></label>
                    <input type="range" id="pdf-quality" min="10" max="80" value="30" style="width:100%; accent-color:#e11d48;" oninput="document.getElementById('pdf-q-val').innerText = this.value < 40 ? 'Maximum' : this.value < 60 ? 'High' : 'Normal'">
                    <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--muted); margin-top:5px;">
                        <span>Under 10MB Target</span>
                        <span>Better Quality</span>
                    </div>
                    <p style="font-size: 0.7rem; color: #ef4444; margin-top:10px;">⚠️ Note: Text becomes non-selectable in Extreme mode.</p>
                </div>

                <div class="upload-area" id="pdf-upload-box" onclick="document.getElementById('pdf-input-internal').click()">
                    <div class="u-icon">📄</div>
                    <p><strong>Click to Force-Compress PDF</strong></p>
                    <p style="margin-top:4px; font-size:0.8rem;">Guaranteed reduction for ANY file type.</p>
                    <input type="file" id="pdf-input-internal" accept=".pdf" hidden>
                </div>

                <div id="pdf-panel" class="result-box" style="text-align:center; display:none;">
                    <label id="pdf-status-text">Initializing Nuclear Engine…</label>
                    <div class="progress-track"><div class="progress-fill" id="pdf-progress" style="background:#e11d48"></div></div>
                    <p id="pdf-done-msg" style="display:none;font-weight:700;color:#059669;margin-bottom:12px;"></p>
                    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                        <button class="btn btn-red" id="pdf-dl-btn" style="display:none;">⬇️ Download Compressed PDF</button>
                        <button class="btn btn-outline" id="pdf-retry-btn" onclick="location.reload()">🔄 Start Over</button>
                    </div>
                    <div id="pdf-debug-log" style="font-size:10px;color:#94a3b8;margin-top:15px;text-align:left;max-height:150px;overflow:auto;padding:8px;background:#f1f5f9;border-radius:6px; font-family: monospace;"></div>
                </div>
            </div>
        </div>
    `;

    const input = document.getElementById('pdf-input-internal');
    const panel = document.getElementById('pdf-panel');
    const progress = document.getElementById('pdf-progress');
    const statusText = document.getElementById('pdf-status-text');
    const doneMsg = document.getElementById('pdf-done-msg');
    const dlBtn = document.getElementById('pdf-dl-btn');
    const debugLog = document.getElementById('pdf-debug-log');
    
    const debug = (msg) => {
        debugLog.style.display = 'block';
        debugLog.innerHTML += `<div>> ${msg}</div>`;
        debugLog.scrollTop = debugLog.scrollHeight;
    };

    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const val = document.getElementById('pdf-quality').value;
        const quality = val / 100; // Straight quality

        document.getElementById('pdf-upload-box').style.display = 'none';
        panel.style.display = 'block';
        
        try {
            const arrayBuffer = await file.arrayBuffer();
            const compressed = await compressPDF(arrayBuffer, quality, (p) => {
                progress.style.width = p + '%';
                statusText.innerText = `Re-rendering PDF: ${p}% complete`;
            }, debug);

            const blob = new Blob([compressed], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            const oldSize = (file.size / 1024 / 1024).toFixed(2);
            const newSize = (blob.size / 1024 / 1024).toFixed(2);
            const saving = (((file.size - blob.size) / file.size) * 100).toFixed(1);

            statusText.innerText = 'Nuclear Compression Success!';
            doneMsg.innerText = `✅ Shrinked ${oldSize}MB → ${newSize}MB (${saving}% saved)`;
            doneMsg.style.display = 'block';
            dlBtn.style.display = 'inline-flex';
            dlBtn.onclick = () => {
                const a = document.createElement('a');
                a.href = url;
                a.download = `shrunk-${file.name}`;
                a.click();
            };
        } catch (err) {
            debug(`CRITICAL ERROR: ${err.message}`);
            statusText.innerText = 'Nuclear Engine Failed: ' + err.message;
        }
    };
}
