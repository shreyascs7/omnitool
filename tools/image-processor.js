function renderImageTool(container, type) {
    const isReducer = type === 'reducer';
    const accentColor = isReducer ? '#059669' : '#10b981';
    
    container.innerHTML = `
        <div class="tool-container" style="border-top: 5px solid ${accentColor};">
            <div class="tool-header">
                <h2>${isReducer ? 'Image Size Reducer' : 'Image Converter'}</h2>
                <p>${isReducer ? 'Optimize and compress image size without losing quality.' : 'Convert images between JPG, PNG, and WebP formats.'}</p>
            </div>
            
            <div class="upload-area" id="drop-zone">
                <span class="upload-icon">📁</span>
                <p><strong>Click to upload</strong> or drag and drop</p>
                <p style="font-size: 0.8rem; color: #64748b;">JPG, PNG, WebP (Max 10MB)</p>
                <input type="file" id="file-input" hidden accept="image/*">
            </div>

            <div id="image-options" class="result-area" style="background: white; border: 1px solid #e2e8f0;">
                <div class="form-group">
                    <label>File detected: <span id="file-name" style="color:#2563eb"></span></label>
                </div>
                
                <div class="form-group">
                    <label>Target Format</label>
                    <select id="target-format">
                        <option value="image/png">PNG</option>
                        <option value="image/jpeg">JPG</option>
                        <option value="image/webp">WebP</option>
                    </select>
                </div>

                ${isReducer ? `
                <div class="form-group">
                    <label>Quality (<span id="quality-val">80</span>%)</label>
                    <input type="range" id="quality-range" min="10" max="100" value="80" style="width:100%">
                </div>
                ` : ''}

                <button id="process-btn" class="btn-primary" style="background:${accentColor}; width:100%">
                    ${isReducer ? 'Optimize & Download' : 'Convert & Download'}
                </button>
            </div>
        </div>
        <canvas id="canvas" style="display:none;"></canvas>
    `;

    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const options = document.getElementById('image-options');
    const fileNameSpan = document.getElementById('file-name');
    const processBtn = document.getElementById('process-btn');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    
    let selectedFile = null;

    dropZone.onclick = () => fileInput.click();
    
    fileInput.onchange = (e) => handleFile(e.target.files[0]);

    if (isReducer) {
        const qualityRange = document.getElementById('quality-range');
        const qualityVal = document.getElementById('quality-val');
        qualityRange.oninput = () => qualityVal.innerText = qualityRange.value;
    }

    function handleFile(file) {
        if (!file || !file.type.startsWith('image/')) return;
        selectedFile = file;
        fileNameSpan.innerText = file.name;
        options.classList.add('active');
        dropZone.style.display = 'none';
    }

    processBtn.onclick = () => {
        if (!selectedFile) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                
                const format = document.getElementById('target-format').value;
                const quality = isReducer ? document.getElementById('quality-range').value / 100 : 0.9;
                
                const dataUrl = canvas.toDataURL(format, quality);
                const link = document.createElement('a');
                link.download = `optimized-${selectedFile.name.split('.')[0]}${format === 'image/jpeg' ? '.jpg' : format === 'image/png' ? '.png' : '.webp'}`;
                link.href = dataUrl;
                link.click();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(selectedFile);
    };
}
