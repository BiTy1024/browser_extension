(function() {
    'use strict';

    async function hasCompletedWritingToday() {
        try {
            const today = new Date().toDateString();
            const result = await chrome.storage.local.get(['youtube-writing-completed']);
            return result['youtube-writing-completed'] === today;
        } catch (error) {
            console.log('Storage error, defaulting to false:', error);
            return false;
        }
    }

    async function setCompletedToday() {
        try {
            const today = new Date().toDateString();
            await chrome.storage.local.set({'youtube-writing-completed': today});
        } catch (error) {
            console.log('Error saving completion:', error);
        }
    }

    function countWords(text) {
        if (!text || text.trim().length === 0) return 0;
        const words = text.trim().split(/\s+/);
        return words.filter(word => word.length > 0).length;
    }

    function showWritingPrompt() {
        if (document.getElementById('youtube-writing-prompt')) return;

        document.documentElement.style.background = 'white';
        document.documentElement.style.overflow = 'hidden';

        if (document.body) {
            Array.from(document.body.children).forEach(child => {
                child.style.display = 'none';
            });
        }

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

        const textarea = document.getElementById('writing-textarea');
        const wordCountEl = document.getElementById('word-count');
        const publishBtn = document.getElementById('publish-btn');

        textarea.addEventListener('input', function() {
            const text = textarea.value;
            const wordCount = countWords(text);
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

        publishBtn.addEventListener('click', async function() {
            const wordCount = countWords(textarea.value);
            if (wordCount >= 100) {
                await setCompletedToday();
                promptDiv.remove();
                allowYouTubeAccess();
            }
        });

        textarea.focus();
    }

    function allowYouTubeAccess() {
        document.documentElement.style.background = '';
        document.documentElement.style.overflow = '';
        if (document.body) {
            Array.from(document.body.children).forEach(child => {
                if (child.id !== 'youtube-writing-prompt') child.style.display = '';
            });
        }
        const existingPrompt = document.getElementById('youtube-writing-prompt');
        if (existingPrompt) existingPrompt.remove();
    }

    async function initializeExtension() {
        const completed = await hasCompletedWritingToday();
        if (completed) {
            allowYouTubeAccess();
        } else {
            showWritingPrompt();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeExtension, { once: true });
    } else {
        initializeExtension();
    }

    window.addEventListener('load', async function() {
        if (!document.getElementById('youtube-writing-prompt')) {
            const completed = await hasCompletedWritingToday();
            if (!completed) showWritingPrompt();
        }
    }, { once: true });
})();
