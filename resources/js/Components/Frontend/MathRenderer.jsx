import { MathJax } from 'better-react-mathjax';
import React from 'react';

/**
 * Content sanitizer to clean Microsoft Word HTML while preserving equations
 */
const sanitizeWordContent = (html) => {
    if (!html) return '';

    // Create a temporary DOM element to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Remove MSO-specific attributes and clean up spans
    const cleanElement = (element) => {
        if (element.nodeType === Node.ELEMENT_NODE) {
            // Preserve equation images
            if (element.tagName === 'IMG' && element.src && element.src.includes('latex.codecogs.com')) {
                // Keep equation images but clean up attributes
                const img = document.createElement('img');
                img.src = element.src;
                img.alt = element.title || element.alt || '';
                img.className = 'equation-image';
                img.style.cssText = 'vertical-align: middle; max-width: 100%; height: auto; margin: 0 2px;';
                return img;
            }

            // For text content, extract just the text and preserve structure
            if (element.tagName === 'SPAN' || element.tagName === 'P') {
                const fragment = document.createDocumentFragment();
                
                for (let child of Array.from(element.childNodes)) {
                    if (child.nodeType === Node.TEXT_NODE) {
                        // Clean up text content
                        let textContent = child.textContent
                            .replace(/\s+/g, ' ') // Normalize whitespace
                            .trim();
                        
                        if (textContent) {
                            fragment.appendChild(document.createTextNode(textContent + ' '));
                        }
                    } else if (child.nodeType === Node.ELEMENT_NODE) {
                        const cleanedChild = cleanElement(child);
                        if (cleanedChild) {
                            fragment.appendChild(cleanedChild);
                        }
                    }
                }
                
                return fragment;
            }
        } else if (element.nodeType === Node.TEXT_NODE) {
            // Clean up text nodes
            let textContent = element.textContent
                .replace(/\s+/g, ' ')
                .trim();
            
            if (textContent) {
                return document.createTextNode(textContent + ' ');
            }
        }

        return null;
    };

    // Clean the content
    const cleanedFragment = document.createDocumentFragment();
    for (let child of Array.from(tempDiv.childNodes)) {
        const cleaned = cleanElement(child);
        if (cleaned) {
            cleanedFragment.appendChild(cleaned);
        }
    }

    // Create a clean container and get the HTML
    const cleanDiv = document.createElement('div');
    cleanDiv.appendChild(cleanedFragment);
    
    // Final cleanup of the HTML string
    let cleanedHtml = cleanDiv.innerHTML
        .replace(/\s+/g, ' ') // Normalize spaces
        .replace(/\s+</g, ' <') // Clean space before tags
        .replace(/>\s+/g, '> ') // Clean space after tags
        .replace(/\s+([.,:;!?])/g, '$1') // Remove space before punctuation
        .trim();

    return cleanedHtml;
};

/**
 * MathRenderer Component
 * 
 * This component properly handles mixed content containing:
 * - Pre-rendered equation images from TinyMCE CodeCogs
 * - Microsoft Word formatted content with embedded equations
 * - Raw LaTeX text that needs MathJax processing
 * - Regular HTML content
 * 
 * It prevents conflicts between MathJax processing and already-rendered equation images.
 */
const MathRenderer = ({ content, className = "" }) => {
    if (!content) return null;

    // Check if content contains equation images (already processed by CodeCogs)
    const hasEquationImages = content.includes('class="equation-image"') || 
                             content.includes('latex.codecogs.com');

    // Check if content has MSO (Microsoft Office) formatting
    const hasMSOFormatting = content.includes('MsoNormal') || 
                            content.includes('mso-') ||
                            content.includes('lang="EN-IN"');

    // If content has equation images, sanitize and render without MathJax wrapper
    if (hasEquationImages) {
        let processedContent = content;
        
        // If it has MSO formatting, sanitize it
        if (hasMSOFormatting) {
            processedContent = sanitizeWordContent(content);
        }

        return (
            <div 
                className={`math-content-mixed ${className}`}
                dangerouslySetInnerHTML={{ __html: processedContent }}
            />
        );
    }

    // If content has raw LaTeX or math expressions, wrap with MathJax
    const hasRawMath = content.includes('\\(') || 
                      content.includes('\\[') || 
                      content.includes('$$') ||
                      content.includes('$');

    if (hasRawMath) {
        return (
            <MathJax className={className}>
                <div dangerouslySetInnerHTML={{ __html: content }} />
            </MathJax>
        );
    }

    // For regular HTML content without math
    let processedContent = content;
    if (hasMSOFormatting) {
        processedContent = sanitizeWordContent(content);
    }

    return (
        <div 
            className={`math-content-regular ${className}`}
            dangerouslySetInnerHTML={{ __html: processedContent }}
        />
    );
};

export default MathRenderer;