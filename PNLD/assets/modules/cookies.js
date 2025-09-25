// Test if cookies are supported
const areCookiesSupported = () => {
   try {
       const testKey = '__cookie_test__';
       document.cookie = `${testKey}=test; path=/`;
       const supported = document.cookie.indexOf(testKey) !== -1;
       if (supported) {
           // Clean up test cookie
           document.cookie = `${testKey}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
       }
       return supported;
   } catch (e) {
       return false;
   }
};

// Cache the result to avoid repeated testing
let storageType = null;
const getStorageMethod = () => {
   if (storageType === null) {
       if (areCookiesSupported()) {
           storageType = 'cookies';
           console.log('Using cookies for storage');
       } else if (typeof Storage !== 'undefined') {
           storageType = 'localStorage';
           console.log('Using localStorage fallback (cookies not supported)');
       } else {
           storageType = 'none';
           console.warn('No storage method available');
       }
   }
   return storageType;
};

// Helper functions for localStorage fallback
const setLocalStorage = (name, value, days = 7) => {
   try {
       const expirationTime = days ? Date.now() + (days * 24 * 60 * 60 * 1000) : null;
       const data = {
           value: value,
           expiration: expirationTime
       };
       localStorage.setItem(name, JSON.stringify(data));
       return true;
   } catch (e) {
       console.warn('localStorage not available:', e);
       return false;
   }
};

const getLocalStorage = (name) => {
   try {
       const item = localStorage.getItem(name);
       if (!item) return null;
       
       const data = JSON.parse(item);
       
       // Check if item has expired
       if (data.expiration && Date.now() > data.expiration) {
           localStorage.removeItem(name);
           return null;
       }
       
       return data.value;
   } catch (e) {
       console.warn('Error reading from localStorage:', e);
       return null;
   }
};

const removeLocalStorage = (name) => {
   try {
       localStorage.removeItem(name);
       return true;
   } catch (e) {
       console.warn('Error removing from localStorage:', e);
       return false;
   }
};

// Main storage functions with fallback
export const setCookie = (name, value, days = 7, path = "/") => {
   const method = getStorageMethod();
   
   // Try cookies first
   if (method === 'cookies') {
       let expires = "";
       if (days) {
           const date = new Date();
           date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
           expires = "; expires=" + date.toUTCString();
       }
       document.cookie = name + "=" + (value || "") + expires + "; path=" + path;
   } else if (method === 'localStorage') {
       // Fallback to localStorage
       setLocalStorage(name, value, days);
   }
};

export const getCookie = (name) => {
   const method = getStorageMethod();
   
   // Try cookies first
   if (method === 'cookies') {
       const nameEQ = name + "=";
       const ca = document.cookie.split(";");
       for (let i = 0; i < ca.length; i++) {
           let c = ca[i];
           while (c.charAt(0) === " ") c = c.substring(1, c.length);
           if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
       }
       return null;
   } else if (method === 'localStorage') {
       // Fallback to localStorage
       return getLocalStorage(name);
   }
   return null;
};

export const eraseCookie = (name, path = "/") => {
   const method = getStorageMethod();
   
   // Try cookies first
   if (method === 'cookies') {
       document.cookie = name + "=; Max-Age=-99999999; path=" + path;
   } else if (method === 'localStorage') {
       // Fallback to localStorage
       removeLocalStorage(name);
   }
};

// Additional utility functions
export const isStorageSupported = () => {
   return getStorageMethod() !== 'none';
};

export const getStorageType = () => {
   return getStorageMethod();
};