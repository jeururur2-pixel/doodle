// Whiteboard Doodle Application
class WhiteboardApp {
    constructor() {
        this.canvas = document.getElementById('whiteboard');
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.currentTool = 'pen';
        this.currentColor = '#000000';
        this.currentSize = 3;
        this.lastX = 0;
        this.lastY = 0;
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.setupEventListeners();
        this.setupToolbar();
        this.setupResponsiveCanvas();
    }
    
    setupCanvas() {
        // Set canvas size
        this.canvas.width = 800;
        this.canvas.height = 600;
        
        // Set default drawing styles
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineWidth = this.currentSize;
        
        // Set white background
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseout', () => this.stopDrawing());
        
        // Touch events for mobile
        this.canvas.addEventListener('touchstart', (e) => this.startDrawing(e));
        this.canvas.addEventListener('touchmove', (e) => this.draw(e));
        this.canvas.addEventListener('touchend', () => this.stopDrawing());
        
        // Prevent scrolling on touch devices
        this.canvas.addEventListener('touchstart', (e) => e.preventDefault());
        this.canvas.addEventListener('touchmove', (e) => e.preventDefault());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Window resize
        window.addEventListener('resize', () => this.setupResponsiveCanvas());
    }
    
    setupToolbar() {
        // Tool buttons
        const toolButtons = document.querySelectorAll('.tool-btn');
        toolButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setTool(e.target.dataset.tool);
                this.updateToolButtons(e.target);
            });
        });
        
        // Color buttons
        const colorButtons = document.querySelectorAll('.color-btn');
        colorButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setColor(e.target.dataset.color);
                this.updateColorButtons(e.target);
            });
        });
        
        // Brush size slider
        const brushSize = document.getElementById('brush-size');
        const sizeDisplay = document.querySelector('.size-display');
        
        brushSize.addEventListener('input', (e) => {
            this.setSize(parseInt(e.target.value));
            sizeDisplay.textContent = e.target.value + 'px';
        });
    }
    
    setupResponsiveCanvas() {
        const container = this.canvas.parentElement;
        const containerWidth = container.clientWidth - 40; // Account for padding
        
        if (containerWidth < 800) {
            this.canvas.width = containerWidth;
            this.canvas.height = (containerWidth * 600) / 800; // Maintain aspect ratio
        } else {
            this.canvas.width = 800;
            this.canvas.height = 600;
        }
        
        // Redraw with white background
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update drawing styles
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineWidth = this.currentSize;
    }
    
    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }
    
    getTouchPos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const touch = e.touches[0];
        return {
            x: (touch.clientX - rect.left) * scaleX,
            y: (touch.clientY - rect.top) * scaleY
        };
    }
    
    startDrawing(e) {
        this.isDrawing = true;
        
        let pos;
        if (e.type === 'touchstart') {
            pos = this.getTouchPos(e);
        } else {
            pos = this.getMousePos(e);
        }
        
        this.lastX = pos.x;
        this.lastY = pos.y;
        
        if (this.currentTool === 'pen') {
            this.ctx.beginPath();
            this.ctx.moveTo(this.lastX, this.lastY);
        }
    }
    
    draw(e) {
        if (!this.isDrawing) return;
        
        let pos;
        if (e.type === 'touchmove') {
            pos = this.getTouchPos(e);
        } else {
            pos = this.getMousePos(e);
        }
        
        if (this.currentTool === 'pen') {
            this.ctx.lineTo(pos.x, pos.y);
            this.ctx.stroke();
        } else if (this.currentTool === 'eraser') {
            this.ctx.globalCompositeOperation = 'destination-out';
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, this.currentSize, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalCompositeOperation = 'source-over';
        }
        
        this.lastX = pos.x;
        this.lastY = pos.y;
    }
    
    stopDrawing() {
        this.isDrawing = false;
        this.ctx.beginPath();
    }
    
    setTool(tool) {
        this.currentTool = tool;
        
        if (tool === 'clear') {
            this.clearCanvas();
        }
        
        // Update cursor
        if (tool === 'eraser') {
            this.canvas.style.cursor = 'grab';
        } else {
            this.canvas.style.cursor = 'crosshair';
        }
    }
    
    setColor(color) {
        this.currentColor = color;
        this.ctx.strokeStyle = color;
    }
    
    setSize(size) {
        this.currentSize = size;
        this.ctx.lineWidth = size;
    }
    
    updateToolButtons(activeBtn) {
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }
    
    updateColorButtons(activeBtn) {
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }
    
    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    handleKeyboard(e) {
        // Keyboard shortcuts
        switch(e.key.toLowerCase()) {
            case 'e':
                this.setTool('eraser');
                this.updateToolButtons(document.querySelector('[data-tool="eraser"]'));
                break;
            case 'p':
                this.setTool('pen');
                this.updateToolButtons(document.querySelector('[data-tool="pen"]'));
                break;
            case 'c':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.clearCanvas();
                }
                break;
            case '1':
                this.setColor('#000000');
                this.updateColorButtons(document.querySelector('[data-color="#000000"]'));
                break;
            case '2':
                this.setColor('#ff0000');
                this.updateColorButtons(document.querySelector('[data-color="#ff0000"]'));
                break;
            case '3':
                this.setColor('#00ff00');
                this.updateColorButtons(document.querySelector('[data-color="#00ff00"]'));
                break;
            case '4':
                this.setColor('#0000ff');
                this.updateColorButtons(document.querySelector('[data-color="#0000ff"]'));
                break;
        }
    }
}

// Navigation functionality
class Navigation {
    constructor() {
        this.setupSmoothScrolling();
        this.setupActiveLinks();
    }
    
    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
    
    setupActiveLinks() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                if (scrollY >= (sectionTop - 200)) {
                    current = section.getAttribute('id');
                }
            });
            
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });
    }
}

// Utility functions
class Utils {
    static showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'error' ? '#dc3545' : '#28a745',
            color: 'white',
            padding: '12px 20px',
            borderRadius: '5px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            zIndex: '10000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize whiteboard
    const whiteboard = new WhiteboardApp();
    
    // Initialize navigation
    const navigation = new Navigation();
    
    // Show welcome message
    setTimeout(() => {
        Utils.showNotification('Welcome to DoodleBoard! Start drawing by clicking and dragging on the canvas.', 'info');
    }, 1000);
    
    // Add keyboard shortcuts help
    document.addEventListener('keydown', (e) => {
        if (e.key === '?' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            Utils.showNotification('Keyboard shortcuts: E (Eraser), P (Pen), C+Ctrl (Clear), 1-4 (Colors)', 'info');
        }
    });
    
    // Handle page visibility change (save/restore canvas state)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            // Page is hidden - could save state here if needed
        } else {
            // Page is visible - could restore state here if needed
        }
    });
    
    // Add touch device detection
    if ('ontouchstart' in window) {
        document.body.classList.add('touch-device');
        Utils.showNotification('Touch device detected! You can draw with your finger.', 'info');
    }
    
    // Performance optimization: throttle resize events
    const debouncedResize = Utils.debounce(() => {
        whiteboard.setupResponsiveCanvas();
    }, 250);
    
    window.addEventListener('resize', debouncedResize);
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { WhiteboardApp, Navigation, Utils };
}
