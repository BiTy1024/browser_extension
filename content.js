// YouTube Writing Prompt Extension
(function() {
    'use strict';
    
    // Check if user has already completed writing today
    function hasCompletedWritingToday() {
        const today = new Date().toDateString();
        const lastCompleted = localStorage.getItem('youtube-writing-completed');
        return lastCompleted === today;
    }
    
    // Set completion for today
    function setCompletedToday() {
        const today = new Date().toDateString();
        localStorage.setItem('youtube-writing-completed', today);
    }
    
    // Count words in text
    function countWords(text) {
        if (!text || text.trim().length === 0) {
            return 0;
        }
        const words = text.trim().split(/\s+/);
        return words.filter(word => word.length > 0).length;
    }
    
    // Create and show writing prompt
    function showWritingPrompt() {
        // Hide all existing content
        document.documentElement.style.background = 'white';
        document.documentElement.style.overflow = 'hidden';
        
        if (document.body) {
            Array.from(document.body.children).forEach(child => {
                child.style.display = 'none';
            });
        }
        
        // Create prompt overlay
        const promptDiv = document.createElement('div');
        promptDiv.id = 'youtube-writing-prompt';
        promptDiv.innerHTML = `
            <div class="prompt-container">
                <h2>Schreibe zuerst etwas ✍️</h2>
                <p style="margin-bottom: 20px; color: #666; font-size: 16px;">
                    Bevor du YouTube nutzen kannst, schreibe mindestens 100 Wörter über ein beliebiges Thema.
                </p>
                <textarea id="writing-textarea" placeholder="Beginne hier zu schreiben..."></textarea>
                <div class="word-count" id="word-count">0 / 100 Wörter</div>
                <button id="publish-btn" disabled>Veröffentlichen</button>
            </div>
        `;
        
        document.body.appendChild(promptDiv);
        
        // Add event listeners
        const textarea = document.getElementById('writing-textarea');
        const wordCountEl = document.getElementById('word-count');
        const publishBtn = document.getElementById('publish-btn');
        
        textarea.addEventListener('input', function() {
            const text = textarea.value;
            const wordCount = countWords(text);
            
            console.log('Text:', text); // Debug
            console.log('Word count:', wordCount); // Debug
            
            wordCountEl.textContent = `${wordCount} / 100 Wörter`;
            
            if (wordCount >= 100) {
                publishBtn.disabled = false;
                wordCountEl.classList.add('complete');
                wordCountEl.style.color = '#22c55e';
            } else {
                publishBtn.disabled = true;
                wordCountEl.classList.remove('complete');
                wordCountEl.style.color = '#666';
            }
        });
        
        publishBtn.addEventListener('click', function() {
            const wordCount = countWords(textarea.value);
            if (wordCount >= 100) {
                setCompletedToday();
                promptDiv.remove();
                allowYouTubeAccess();
            }
        });
        
        // Focus on textarea
        textarea.focus();
    }
    
    // Allow normal YouTube access
    function allowYouTubeAccess() {
        document.documentElement.style.background = '';
        document.documentElement.style.overflow = '';
        
        if (document.body) {
            Array.from(document.body.children).forEach(child => {
                if (child.id !== 'youtube-writing-prompt') {
                    child.style.display = '';
                }
            });
        }
        
        // Remove any existing prompt
        const existingPrompt = document.getElementById('youtube-writing-prompt');
        if (existingPrompt) {
            existingPrompt.remove();
        }
    }
    
    // Main logic
    function initializeExtension() {
        if (hasCompletedWritingToday()) {
            allowYouTubeAccess();
        } else {
            showWritingPrompt();
        }
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeExtension);
    } else {
        initializeExtension();
    }
    
    // Also run on window load as backup
    window.addEventListener('load', function() {
        if (!hasCompletedWritingToday()) {
            showWritingPrompt();
        }
    });
})();