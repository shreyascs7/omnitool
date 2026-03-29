function renderQRTool(container) {
    container.innerHTML = `
        <div class="tool-container" style="border-top: 5px solid #8b5cf6;">
            <div class="tool-header">
                <h2>QR Code Generator</h2>
                <p>Create high-quality QR codes for URLs, text, or emails.</p>
            </div>
            <div class="form-group">
                <label>Enter URL or Text</label>
                <input type="text" id="qr-data" placeholder="https://example.com">
            </div>
            <button id="generate-qr" class="btn-primary" style="background:#8b5cf6;">Generate QR Code</button>

            <div id="qr-result" class="result-area" style="text-align:center;">
                <div id="qr-image" style="margin: 1.5rem auto; padding:10px; background:white; width:fit-content; border:1px solid #ddd;">
                    <!-- QR Placeholder -->
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=OmniTool" id="qr-img-el">
                </div>
                <button id="download-qr" class="btn-secondary">Download PNG</button>
            </div>
        </div>
    `;

    const btn = document.getElementById('generate-qr');
    const input = document.getElementById('qr-data');
    const result = document.getElementById('qr-result');
    const imgEl = document.getElementById('qr-img-el');

    const downloadBtn = document.getElementById('download-qr');

    btn.onclick = () => {
        const val = input.value.trim();
        if (!val) return alert("Please enter some text");
        
        imgEl.src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(val)}`;
        imgEl.onload = () => {
            result.classList.add('active');
            downloadBtn.style.display = 'inline-flex';
        };
    };

    downloadBtn.onclick = () => {
        const link = document.createElement('a');
        link.download = 'qrcode.png';
        link.href = imgEl.src;
        // Since qrserver returns an image, we can just link to it or draw to canvas for better compatibility.
        // For simplicity and to avoid CORS on download, we'll fetch and blob it.
        fetch(imgEl.src)
            .then(response => response.blob())
            .then(blob => {
                const url = window.URL.createObjectURL(blob);
                link.href = url;
                link.click();
                window.URL.revokeObjectURL(url);
            })
            .catch(() => {
                // Fallback to just opening in new tab if blob fails
                window.open(imgEl.src, '_blank');
            });
    };
}
