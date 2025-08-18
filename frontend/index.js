// Frontend JavaScript for URL Shortener

// API endpoint configuration
const API_BASE_URL = 'http://localhost:3000';

// DOM elements
const shortenForm = document.getElementById('shorten-form');
const originalUrlInput = document.getElementById('originalUrl');
const resultDiv = document.getElementById('result');
const shortUrlLink = document.getElementById('shortUrl');
const copyBtn = document.getElementById('copyBtn');

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    console.log('URL Shortener frontend loaded');
});

shortenForm.addEventListener('submit', handleShortenUrl);
copyBtn.addEventListener('click', handleCopyUrl);

// Handle URL shortening
async function handleShortenUrl(event) {
    event.preventDefault();
    
    const originalUrl = originalUrlInput.value.trim();
    
    if (!originalUrl) {
        alert('Por favor, insira uma URL válida');
        return;
    }
    
    if (!isValidUrl(originalUrl)) {
        alert('Por favor, insira uma URL válida (ex: https://exemplo.com)');
        return;
    }
    
    try {
        // Show loading state
        shortenForm.querySelector('button').textContent = 'Encurtando...';
        shortenForm.querySelector('button').disabled = true;
        
        const response = await fetch(`${API_BASE_URL}/api/shorten`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ originalUrl })
        });
        
        if (!response.ok) {
            throw new Error('Erro ao encurtar URL');
        }
        
        const data = await response.json();
        
        // Display the shortened URL
        displayShortenedUrl(data.shortUrl);
        
    } catch (error) {
        console.error('Error:', error);
        alert('Erro ao encurtar URL. Por favor, tente novamente.');
    } finally {
        // Reset button state
        shortenForm.querySelector('button').textContent = 'Encurtar';
        shortenForm.querySelector('button').disabled = false;
    }
}

// Display the shortened URL
function displayShortenedUrl(shortUrl) {
    const fullShortUrl = `${API_BASE_URL}/${shortUrl}`;
    shortUrlLink.href = fullShortUrl;
    shortUrlLink.textContent = fullShortUrl;
    
    // Show result section
    resultDiv.classList.remove('hidden');
    resultDiv.style.display = 'flex';
}

// Handle copying URL to clipboard
async function handleCopyUrl() {
    const urlToCopy = shortUrlLink.textContent;
    
    try {
        await navigator.clipboard.writeText(urlToCopy);
        
        // Show success feedback
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copiado!';
        copyBtn.style.background = '#28a745';
        
        // Reset button after 2 seconds
        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.style.background = '';
        }, 2000);
        
    } catch (error) {
        console.error('Error copying to clipboard:', error);
        
        // Fallback for older browsers
        fallbackCopyToClipboard(urlToCopy);
    }
}

// Fallback copy method for older browsers
function fallbackCopyToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        alert('URL copiada para a área de transferência!');
    } catch (error) {
        console.error('Fallback copy failed:', error);
        alert('Não foi possível copiar a URL. Por favor, copie manualmente.');
    }
    
    document.body.removeChild(textArea);
}

// Validate URL format
function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

// Handle Enter key in URL input
originalUrlInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        handleShortenUrl(event);
    }
});

// Clear result when user starts typing new URL
originalUrlInput.addEventListener('input', () => {
    if (originalUrlInput.value.trim() === '') {
        resultDiv.classList.add('hidden');
        resultDiv.style.display = 'none';
    }
});
