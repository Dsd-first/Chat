// Chat Application JavaScript
class ChatApp {
    constructor() {
        this.chatContainer = document.getElementById('chatContainer');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.characterCount = document.getElementById('characterCount');
        this.statusIndicator = document.getElementById('statusIndicator');
        
        this.isTyping = false;
        this.maxChars = 4000;
        
        this.initializeEventListeners();
        this.initializeMarked();
    }
    
    initializeEventListeners() {
        // Send button click
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // Enter key handling
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Auto-resize textarea
        this.messageInput.addEventListener('input', (e) => {
            this.updateCharacterCount();
            this.autoResizeTextarea(e.target);
        });
        
        // Focus input on page load
        this.messageInput.focus();
    }
    
    initializeMarked() {
        // Configure marked.js for better markdown rendering
        if (typeof marked !== 'undefined') {
            marked.setOptions({
                breaks: true,
                gfm: true,
                sanitize: false,
                smartypants: true
            });
        }
    }
    
    autoResizeTextarea(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
    
    updateCharacterCount() {
        const count = this.messageInput.value.length;
        this.characterCount.textContent = `${count}/${this.maxChars}`;
        
        if (count > this.maxChars * 0.9) {
            this.characterCount.style.color = '#dc3545';
        } else if (count > this.maxChars * 0.7) {
            this.characterCount.style.color = '#ffc107';
        } else {
            this.characterCount.style.color = '#6c757d';
        }
        
        // Disable send button if over limit
        this.sendButton.disabled = count > this.maxChars;
    }
    
    async sendMessage() {
        const message = this.messageInput.value.trim();
        
        if (!message || this.isTyping) {
            return;
        }
        
        if (message.length > this.maxChars) {
            this.showError('消息过长，请缩短后重试。');
            return;
        }
        
        // Add user message to chat
        this.addMessage(message, 'user');
        
        // Clear input
        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';
        this.updateCharacterCount();
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Send request to backend
            const response = await fetch('/ask', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt: message })
            });
            
            const data = await response.json();
            
            // Hide typing indicator
            this.hideTypingIndicator();
            
            if (!response.ok) {
                throw new Error(data.error || `HTTP ${response.status}`);
            }
            
            if (data.response) {
                this.addMessage(data.response, 'assistant');
            } else {
                this.showError('AI 没有返回有效响应，请重试。');
            }
            
        } catch (error) {
            console.error('Chat error:', error);
            this.hideTypingIndicator();
            
            let errorMessage = '发送消息失败：';
            if (error.message.includes('Failed to fetch')) {
                errorMessage += '网络连接失败，请检查网络设置。';
                this.updateStatus('offline');
            } else if (error.message.includes('500')) {
                errorMessage += 'AI 服务暂时不可用，请稍后重试。';
            } else {
                errorMessage += error.message;
            }
            
            this.showError(errorMessage);
        }
        
        // Focus back to input
        this.messageInput.focus();
    }
    
    addMessage(text, role, isError = false) {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${role}`;
        
        if (isError) {
            messageElement.className += ' error-message';
        }
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        
        if (role === 'user') {
            avatar.innerHTML = '<i class="fas fa-user"></i>';
        } else {
            avatar.innerHTML = isError ? 
                '<i class="fas fa-exclamation-triangle"></i>' : 
                '<i class="fas fa-robot"></i>';
        }
        
        const content = document.createElement('div');
        content.className = 'message-content';
        
        const textElement = document.createElement('div');
        textElement.className = 'message-text';
        
        // Render markdown if available, otherwise use plain text
        if (typeof marked !== 'undefined' && !isError) {
            try {
                let html = marked.parse(text);
                
                // Sanitize HTML if DOMPurify is available
                if (typeof DOMPurify !== 'undefined') {
                    html = DOMPurify.sanitize(html);
                }
                
                textElement.innerHTML = html;
            } catch (e) {
                console.warn('Markdown parsing failed:', e);
                textElement.textContent = text;
            }
        } else {
            textElement.textContent = text;
        }
        
        content.appendChild(textElement);
        messageElement.appendChild(avatar);
        messageElement.appendChild(content);
        
        // Insert before typing indicator or at the end
        this.chatContainer.appendChild(messageElement);
        
        // Smooth scroll to bottom
        this.scrollToBottom();
        
        return messageElement;
    }
    
    showError(message) {
        this.addMessage(message, 'assistant', true);
    }
    
    showTypingIndicator() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        this.typingIndicator.style.display = 'block';
        this.sendButton.disabled = true;
        this.scrollToBottom();
    }
    
    hideTypingIndicator() {
        this.isTyping = false;
        this.typingIndicator.style.display = 'none';
        this.sendButton.disabled = false;
    }
    
    scrollToBottom() {
        // Smooth scroll to bottom with a slight delay for animations
        setTimeout(() => {
            this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
        }, 100);
    }
    
    updateStatus(status) {
        const indicator = this.statusIndicator;
        const icon = indicator.querySelector('i');
        const text = indicator.querySelector('span');
        
        if (status === 'offline') {
            icon.style.color = '#dc3545';
            text.textContent = '离线';
            indicator.title = 'AI 服务离线';
        } else {
            icon.style.color = '#28a745';
            text.textContent = '在线';
            indicator.title = 'AI 服务在线';
        }
    }
}

// Initialize the chat application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize chat app
    const chatApp = new ChatApp();
    
    // Check connection status periodically
    setInterval(async () => {
        try {
            const response = await fetch('/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: 'test' })
            });
            
            if (response.ok) {
                chatApp.updateStatus('online');
            } else {
                chatApp.updateStatus('offline');
            }
        } catch {
            chatApp.updateStatus('offline');
        }
    }, 30000); // Check every 30 seconds
    
    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            chatApp.messageInput.focus();
        }
    });
});
