function renderTextTool(container) {
    container.innerHTML = `
        <div class="tool-container" style="border-top: 5px solid #6b7280;">
            <div class="tool-header">
                <h2>Text Utilities</h2>
                <p>Quick transformations for your text content.</p>
            </div>
            <div class="form-group">
                <label>Input Text</label>
                <textarea id="text-input" style="width:100%; height:150px; padding:10px; border:1px solid #e2e8f0; border-radius:6px; font-family:inherit;" placeholder="Type or paste your text here..."></textarea>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:1.5rem;">
                <button class="btn-secondary" data-action="upper">UPPERCASE</button>
                <button class="btn-secondary" data-action="lower">lowercase</button>
                <button class="btn-secondary" data-action="capitalize">CapitalizeCase</button>
                <button class="btn-secondary" data-action="reverse">Reverse</button>
                <button class="btn-secondary" data-action="word-count">Word Count</button>
                <button class="btn-red" id="clear-text">Clear</button>
            </div>

            <div id="text-result-container" class="result-area">
                <label id="res-label">Result:</label>
                <div id="text-result" style="white-space:pre-wrap; background:white; padding:1rem; border:1px solid #ddd; border-radius:4px; margin-top:0.5rem; min-height:50px;"></div>
                <button id="copy-text" class="btn-secondary" style="margin-top:10px;">Copy Result</button>
            </div>
        </div>
    `;

    const input = document.getElementById('text-input');
    const resultDiv = document.getElementById('text-result');
    const resultArea = document.getElementById('text-result-container');
    const label = document.getElementById('res-label');
    const copyBtn = document.getElementById('copy-text');

    document.querySelectorAll('[data-action]').forEach(btn => {
        btn.onclick = () => {
            const action = btn.getAttribute('data-action');
            const text = input.value;
            if (!text) return alert("Please enter some text");

            let res = "";
            resultArea.classList.add('active');

            switch(action) {
                case 'upper': res = text.toUpperCase(); break;
                case 'lower': res = text.toLowerCase(); break;
                case 'capitalize': 
                    res = text.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
                    break;
                case 'reverse': res = text.split('').reverse().join(''); break;
                case 'word-count': 
                    const words = text.trim().split(/\s+/).length;
                    const chars = text.length;
                    res = `Words: ${words}\nCharacters: ${chars}`;
                    break;
            }
            resultDiv.innerText = res;
        };
    });

    document.getElementById('clear-text').onclick = () => {
        input.value = "";
        resultDiv.innerText = "";
        resultArea.classList.remove('active');
    };

    copyBtn.onclick = () => {
        navigator.clipboard.writeText(resultDiv.innerText);
        copyBtn.innerText = "Copied!";
        setTimeout(() => copyBtn.innerText = "Copy Result", 2000);
    };
}
