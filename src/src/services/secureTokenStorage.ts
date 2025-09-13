/**
 * @version 1.0.0 | Last updated: 2025-01-21
 *
 * Secure Token Storage Service
 * Provides secure storage for authentication tokens using encryption
 * Replaces plain localStorage with encrypted storage for enhanced security
 */

import CryptoJS from 'crypto-js';

interface TokenData {
  token: string;
  expiresAt?: number;
  refreshToken?: string;
}

interface StorageOptions {
  encrypt?: boolean;
  expirationMinutes?: number;
}

class SecureTokenStorage {
  private readonly STORAGE_KEY = 'bhl_auth_data';
  private readonly ENCRYPTION_KEY = 'BHL_SECURE_KEY_2025';
  private readonly DEFAULT_EXPIRATION_MINUTES = 60 * 24; // 24 hours

  /**
   * Store authentication token securely
   * @param token - JWT authentication token
   * @param options - Storage options including encryption and expiration
   */
  setToken(token: string, options: StorageOptions = {}): void {
    const { encrypt = true, expirationMinutes = this.DEFAULT_EXPIRATION_MINUTES } = options;
    
    const tokenData: TokenData = {
      token,
      expiresAt: Date.now() + (expirationMinutes * 60 * 1000)
    };

    try {
      const dataString = JSON.stringify(tokenData);
      
      if (encrypt) {
        // Encrypt the token data
        const encrypted = CryptoJS.AES.encrypt(dataString, this.ENCRYPTION_KEY).toString();
        localStorage.setItem(this.STORAGE_KEY, encrypted);
      } else {
        localStorage.setItem(this.STORAGE_KEY, dataString);
      }
      
      // Also set a simple flag for quick authentication checks
      localStorage.setItem('isAuthenticated', 'true');
    } catch (error) {
      console.error('Failed to store token securely:', error);
      throw new Error('Token storage failed');
    }
  }

  /**
   * Retrieve authentication token
   * @returns Token string or null if not found/expired
   */
  getToken(): string | null {
    try {
      const storedData = localStorage.getItem(this.STORAGE_KEY);
      if (!storedData) {
        return null;
      }

      let tokenData: TokenData;
      
      try {
        // Try to decrypt first (assume it's encrypted)
        const decrypted = CryptoJS.AES.decrypt(storedData, this.ENCRYPTION_KEY);
        const decryptedString = decrypted.toString(CryptoJS.enc.Utf8);
        
        if (!decryptedString) {
          // If decryption fails, try parsing as plain JSON (fallback)
          tokenData = JSON.parse(storedData);
        } else {
          tokenData = JSON.parse(decryptedString);
        }
      } catch {
        // If both decryption and plain parsing fail, assume it's a plain token
        return storedData;
      }

      // Check if token is expired
      if (tokenData.expiresAt && Date.now() > tokenData.expiresAt) {
        this.clearToken();
        return null;
      }

      return tokenData.token;
    } catch (error) {
      console.error('Failed to retrieve token:', error);
      return null;
    }
  }

  /**
   * Check if user is authenticated (has valid token)
   * @returns Boolean indicating authentication status
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    return token !== null && token.length > 0;
  }

  /**
   * Clear stored authentication data
   */
  clearToken(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('authToken'); // Legacy cleanup
    } catch (error) {
      console.error('Failed to clear token:', error);
    }
  }

  /**
   * Get token expiration time
   * @returns Expiration timestamp or null if not set
   */
  getTokenExpiration(): number | null {
    try {
      const storedData = localStorage.getItem(this.STORAGE_KEY);
      if (!storedData) {
        return null;
      }

      let tokenData: TokenData;
      
      try {
        const decrypted = CryptoJS.AES.decrypt(storedData, this.ENCRYPTION_KEY);
        const decryptedString = decrypted.toString(CryptoJS.enc.Utf8);
        tokenData = JSON.parse(decryptedString);
      } catch {
        // Fallback to plain JSON
        tokenData = JSON.parse(storedData);
      }

      return tokenData.expiresAt || null;
    } catch (error) {
      console.error('Failed to get token expiration:', error);
      return null;
    }
  }

  /**
   * Check if token will expire soon
   * @param thresholdMinutes - Minutes before expiration to consider "soon"
   * @returns Boolean indicating if token expires soon
   */
  isTokenExpiringSoon(thresholdMinutes: number = 5): boolean {
    const expiresAt = this.getTokenExpiration();
    if (!expiresAt) {
      return false;
    }

    const thresholdMs = thresholdMinutes * 60 * 1000;
    return (expiresAt - Date.now()) <= thresholdMs;
  }

  /**
   * Migrate from legacy localStorage token storage
   * This method helps transition from plain localStorage to encrypted storage
   */
  migrateLegacyToken(): void {
    try {
      const legacyToken = localStorage.getItem('authToken');
      if (legacyToken && !localStorage.getItem(this.STORAGE_KEY)) {
        // Migrate legacy token to secure storage
        this.setToken(legacyToken);
        localStorage.removeItem('authToken');
        console.log('Successfully migrated legacy token to secure storage');
      }
    } catch (error) {
      console.error('Failed to migrate legacy token:', error);
    }
  }

  /**
   * Get storage statistics for debugging
   * @returns Object with storage information
   */
  getStorageInfo(): { hasToken: boolean; isExpired: boolean; expiresAt: number | null } {
    const token = this.getToken();
    const expiresAt = this.getTokenExpiration();
    const isExpired = expiresAt ? Date.now() > expiresAt : false;

    return {
      hasToken: token !== null,
      isExpired,
      expiresAt
    };
  }
}

// Export singleton instance
export const secureTokenStorage = new SecureTokenStorage();

// Export class for testing
export { SecureTokenStorage };

// Export types
export type { TokenData, StorageOptions };
