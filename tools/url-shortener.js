function renderURLTool(container) {
    container.innerHTML = `
        <div class="tool-container" style="border-top: 5px solid #3b82f6;">
            <div class="tool-header">
                <h2>URL Shortener</h2>
                <p>Create clean, shareable short links in one click. Our system uses multiple providers to ensure 100% uptime.</p>
            </div>
            <div class="form-group">
                <label for="long-url">Enter your long URL</label>
                <input type="url" id="long-url" placeholder="https://example.com/very-long-path-name" required>
            </div>
            <button id="shorten-btn" class="btn-primary" style="background:#3b82f6;">Shorten URL</button>

            <div id="url-result" class="result-area">
                <label>Your shortened link:</label>
                <div class="copy-group">
                    <input type="text" id="short-url" readonly>
                    <button id="copy-btn" class="btn-secondary">Copy</button>
                </div>
            </div>
        </div>
    `;

    const shortenBtn = document.getElementById('shorten-btn');
    const urlResult = document.getElementById('url-result');
    const shortUrlInput = document.getElementById('short-url');
    const longUrlInput = document.getElementById('long-url');
    const copyBtn = document.getElementById('copy-btn');

    // JSONP Helper - The most reliable way to bypass CORS in the browser
    const fetchJSONP = (url, callbackParam = 'callback') => {
        return new Promise((resolve, reject) => {
            const callbackName = 'jsonp_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
            const script = document.createElement('script');
            
            window[callbackName] = (data) => {
                cleanup();
                resolve(data);
            };

            const cleanup = () => {
                if (script.parentNode) script.parentNode.removeChild(script);
                delete window[callbackName];
            };

            script.onerror = () => {
                cleanup();
                reject(new Error('JSONP load error'));
            };

            const sep = url.includes('?') ? '&' : '?';
            script.src = `${url}${sep}${callbackParam}=${callbackName}`;
            document.body.appendChild(script);
            
            // Timeout after 8 seconds
            setTimeout(() => {
                cleanup();
                reject(new Error('JSONP timeout'));
            }, 8000);
        });
    };

    shortenBtn.addEventListener('click', async () => {
        const longUrl = longUrlInput.value.trim();
        if (!longUrl) return alert('Please enter a valid URL');

        shortenBtn.innerText = 'Shortening...';
        shortenBtn.disabled = true;

        try {
            // Racing Strategy with direct-redirection providers
            const promises = [
                // 1. TinyURL via AllOrigins Proxy - Always direct redirect
                fetch(`https://api.allorigins.win/get?url=${encodeURIComponent('https://tinyurl.com/api-create.php?url=' + encodeURIComponent(longUrl))}`)
                    .then(r => r.json())
                    .then(d => (d.contents && d.contents.startsWith('http')) ? d.contents : Promise.reject('TinyURL failed')),

                // 2. is.gd (JSONP) - Usually direct redirect
                fetchJSONP(`https://is.gd/create.php?format=json&url=${encodeURIComponent(longUrl)}`)
                    .then(d => d.shorturl || Promise.reject('No shorturl'))
            ];

            const fastestShortUrl = await Promise.any(promises);
            shortUrlInput.value = fastestShortUrl;
            urlResult.classList.add('active');
            
            shortenBtn.innerText = 'Success!';
            setTimeout(() => {
                shortenBtn.innerText = 'Shorten URL';
            }, 2000);

        } catch (err) {
            console.error('All shortening providers failed:', err);
            alert('Shortening service is temporarily unavailable. Please try again in 5 minutes.');
            shortenBtn.innerText = 'Shorten URL';
        } finally {
            shortenBtn.disabled = false;
        }
    });

    copyBtn.addEventListener('click', () => {
        shortUrlInput.select();
        document.execCommand('copy');
        const originalText = copyBtn.innerText;
        copyBtn.innerText = 'Copied!';
        setTimeout(() => copyBtn.innerText = originalText, 2000);
    });
}

