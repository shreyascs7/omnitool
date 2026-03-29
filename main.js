// No imports - tools will be loaded via script tags
const app = {
    dashboard: document.getElementById('dashboard'),
    toolView: document.getElementById('tool-view'),
    toolContent: document.getElementById('tool-content'),
    backBtn: document.getElementById('back-btn'),
    homeBtn: document.getElementById('go-home')
};

// Initialize navigation
function init() {
    document.addEventListener('click', (e) => {
        const toolCard = e.target.closest('[data-tool]');
        if (toolCard) {
            const tool = toolCard.getAttribute('data-tool');
            showTool(tool);
        }
    });

    app.backBtn.addEventListener('click', showDashboard);
    app.homeBtn.addEventListener('click', showDashboard);
}

function showDashboard() {
    app.dashboard.classList.add('active');
    app.toolView.classList.remove('active');
    window.scrollTo(0, 0);
}

function showTool(toolId) {
    app.dashboard.classList.remove('active');
    app.toolView.classList.add('active');
    app.toolContent.innerHTML = ''; // Clear previous content

    switch(toolId) {
        case 'url':
            renderURLTool(app.toolContent);
            break;
        case 'image':
            renderImageTool(app.toolContent, 'converter');
            break;
        case 'image-reducer':
            renderImageTool(app.toolContent, 'reducer');
            break;
        case 'pdf':
            renderPDFTool(app.toolContent);
            break;
        case 'qr':
            renderQRTool(app.toolContent);
            break;
        case 'text':
            renderTextTool(app.toolContent);
            break;
        default:
            app.toolContent.innerHTML = '<h2>Tool coming soon!</h2>';
    }
    
    window.scrollTo(0, 0);
}

init();
