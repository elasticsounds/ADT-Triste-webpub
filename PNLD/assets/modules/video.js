// video.js

import { state, setState } from './state.js';

export const stopSLVideo = () => {
    console.log('⏹️ stopSLVideo() called');
    const videoContainer = document.getElementById('sign-language-video');
    const video = state.videoElement;
    if (video) {
        console.log('⏹️ Stopping and resetting video');
        video.pause();
        video.currentTime = 0;
    } else {
        console.log('⏹️ No video element to stop');
    }
    videoContainer.classList.add('hidden');
    setState('videoPlaying', false);
    console.log('⏹️ Video stopped and hidden');
};

export const startSLVideo = () => {
    console.log('🎥 startSLVideo() called');
    const videoContainer = document.getElementById('sign-language-video');
    console.log('🎥 Video container found:', !!videoContainer);

    // Remove the existing video element if it exists
    const existingVideo = videoContainer.querySelector('video');
    if (existingVideo) {
        console.log('🎥 Removing existing video element');
        existingVideo.remove();
    }

    if (!state.videoSource) {
        console.log('❌ No video source available. state.videoSource:', state.videoSource);
        console.log('🎥 Current page:', state.currentPage);
        console.log('🎥 Video files available:', state.videoFiles);
        return;
    }
    
    console.log('🎥 Video source:', state.videoSource);
    const videoUrl = state.videoSource;
    // Use loadSLVideoWithPromise to load the video
    loadSLVideoWithPromise(videoUrl)
        .then((video) => {
            console.log('🎥 Video loaded successfully');
            // Append the new video element to the container
            videoContainer.appendChild(video);

            // Attempt to play the video
            video.play()
                .then(() => {
                    console.log('🎥 Video is playing successfully');
                    // Video is playing successfully
                    videoContainer.classList.remove('hidden');
                    setState('videoPlaying', true);
                })
                .catch((error) => {
                    // Handle play() error
                    console.warn('❌ Video playback failed:', error);
                });
        })
        .catch((error) => {
            console.error('❌ Failed to start the video:', error);
        });
};

/**
 * Load a sign language video with a promise
 * @param {string} src - The source URL of the video
 * @returns {Promise<HTMLVideoElement>} - Resolves with the video element when loaded
 */
export const loadSLVideoWithPromise = (src) => {
    return new Promise((resolve, reject) => {
        // Process the video source path for different environments
        let videoSrc = src;
        
        if (videoSrc) {
            // Handle various path formats for EPUB readers
            if (videoSrc.startsWith('./')) {
                // Remove ./ prefix
                videoSrc = videoSrc.substring(2);
            }
            
            // For relative paths, make them work in both development and packaged environments
            if (!videoSrc.startsWith('http') && !videoSrc.startsWith('/')) {
                // Check if we're in a packaged webpub (URL contains .webpub or similar)
                const isPackaged = window.location.href.includes('.webpub') || 
                                  window.location.href.includes('thorium') ||
                                  window.location.protocol === 'thorium:' ||
                                  !window.location.href.includes('localhost') && !window.location.href.includes('127.0.0.1');
                
                console.log('🎥 Environment detection - isPackaged:', isPackaged);
                console.log('🎥 Current URL:', window.location.href);
                console.log('🎥 Protocol:', window.location.protocol);
                
                if (isPackaged) {
                    // In packaged environment, use relative paths
                    if (videoSrc.startsWith('PNLD/')) {
                        // Remove PNLD/ prefix for packaged environment
                        videoSrc = videoSrc.substring(5);
                        console.log('🎥 Removed PNLD/ prefix, new path:', videoSrc);
                    }
                    // Try different approaches for packaged environment
                    // Option 1: Use ./video/filename.mp4
                    if (!videoSrc.startsWith('./')) {
                        videoSrc = './' + videoSrc;
                        console.log('🎥 Added ./ prefix, new path:', videoSrc);
                    }
                } else {
                    // In development environment, use absolute paths with PNLD prefix
                    if (videoSrc.startsWith('PNLD/')) {
                        // If it already has PNLD/, make it absolute
                        videoSrc = '/' + videoSrc;
                    } else {
                        // Add PNLD/ prefix and make absolute
                        videoSrc = '/PNLD/' + videoSrc;
                    }
                    console.log('🎥 Development environment, path:', videoSrc);
                }
            }
        }
        
        console.log('🎥 Loading video:', videoSrc, 'from original:', src);
        
        // Create a new video element
        const video = document.createElement('video');
        video.src = videoSrc;
        video.controls = true;
        video.autoplay = true;

        // Add the specified classes
        video.classList.add('w-full', 'h-full', 'object-cover');

        // Update the state with the new video element
        setState('videoElement', video);

        // Handle video events
        video.onloadeddata = () => {
            resolve(video); // Resolve the promise with the video element when loaded
        };

        video.onerror = () => {
            console.warn(`Error loading video: ${src}. Falling back to default video.`);
            
            // Apply same path processing to fallback video
            let fallbackSrc = "video/10_0.mp4";
            const isPackaged = window.location.href.includes('.webpub') || 
                              window.location.href.includes('thorium') ||
                              window.location.protocol === 'thorium:' ||
                              !window.location.href.includes('localhost') && !window.location.href.includes('127.0.0.1');
            
            if (!isPackaged) {
                // In development environment, add PNLD prefix
                fallbackSrc = '/PNLD/' + fallbackSrc;
            }
            
            video.src = fallbackSrc;
            video.load(); // Reload the video with the new source

            // Handle the fallback video loading
            video.onloadeddata = () => {
                resolve(video); // Resolve the promise with the fallback video
            };

            video.onerror = (error) => {
                console.error('Error loading fallback video:', error);
                reject(error); // Reject the promise if the fallback video also fails
            };
        };
    });
};

export const loadCurrentSLVideo = () => {
    console.log('📋 loadCurrentSLVideo() called');
    const videoFiles = state.videoFiles;
    console.log('📋 Available video files:', videoFiles);
    const currentPage = state.currentPage.replace(/_/g, '-');
    console.log('📋 Current page (processed):', currentPage);
    const videoKey = "video-" + currentPage;
    console.log('📋 Looking for video key:', videoKey);
    state.videoSource = videoFiles[videoKey];
    console.log('📋 Video source set to:', state.videoSource);
}

// Create or remove the bottom container for sign language
export const toggleBottomContainer = (show) => {
    const existingContainer = document.getElementById('sign-language-bottom-container');
    
    if (show) {
        // Create the container if it doesn't exist
        if (!existingContainer) {
            const container = document.createElement('div');
            container.id = 'sign-language-bottom-container';
            container.style.height = '300px';
            container.style.width = '100%';
            //container.style.backgroundColor = '#f0f0f0';
            container.style.position = 'fixed';
            container.style.bottom = '0';
            container.style.left = '0';
            container.style.zIndex = '40';
            container.style.display = 'flex';
            container.style.justifyContent = 'center';
            container.style.alignItems = 'center';
            //container.style.borderTop = '1px solid #ddd';
            
            // Move the existing video container into this one if needed
            const videoContainer = document.getElementById('sign-language-video');
            if (videoContainer) {
                container.appendChild(videoContainer);
            } else {
                container.innerHTML = '<div id="sign-language-video" class="w-full h-full"></div>';
            }
            
            document.body.appendChild(container);
            
            // Add padding to the bottom of the body to prevent content from being hidden
            document.body.style.paddingBottom = '300px';
        }
    } else {
        // Remove the container if it exists
        if (existingContainer) {
            // Move the video container back to its original location if needed
            const videoContainer = document.getElementById('sign-language-video');
            if (videoContainer) {
                document.body.appendChild(videoContainer);
            }
            
            existingContainer.remove();
            document.body.style.paddingBottom = '0';
        }
    }
}