import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  User,
  reload
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './config';
import { getFriendlyErrorMessage } from './errorMessages';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '@/types';

// Storage keys for simulated local-only auth
const SIM_USERS_KEY = 'lifeos_sim_users';
const SIM_CURRENT_USER_KEY = 'lifeos_sim_current_user';

// Mock User structure to mirror Firebase User object
export interface SimUser {
  uid: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  password?: string;
  setupComplete: boolean;
  createdAt: string;
}

export type AuthUser = {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
};

// Listeners for auth state changes (used by AuthContext)
let authListeners: ((user: AuthUser | null) => void)[] = [];

// Helper to notify listeners
function notifyListeners(user: AuthUser | null) {
  authListeners.forEach((listener) => listener(user));
}

// Initialise auth state listener
if (isFirebaseConfigured && auth) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      notifyListeners({
        uid: user.uid,
        email: user.email || '',
        emailVerified: user.emailVerified,
        displayName: user.displayName || '',
      });
    } else {
      notifyListeners(null);
    }
  });
} else {
  // Local simulated listener initialization (SSR check for window/AsyncStorage)
  if (typeof window !== 'undefined') {
    AsyncStorage.getItem(SIM_CURRENT_USER_KEY).then((userJson) => {
      if (userJson) {
        const u = JSON.parse(userJson) as SimUser;
        notifyListeners({
          uid: u.uid,
          email: u.email,
          emailVerified: u.emailVerified,
          displayName: u.fullName,
        });
      } else {
        notifyListeners(null);
      }
    });
  }
}

export const authService = {
  // Subscribe to auth state changes
  onAuthStateChanged(callback: (user: AuthUser | null) => void) {
    authListeners.push(callback);
    // Return unsubscribe function
    return () => {
      authListeners = authListeners.filter((listener) => listener !== callback);
    };
  },

  // Sign up
  async signUp(email: string, password: string, fullName: string): Promise<AuthUser> {
    if (isFirebaseConfigured && auth) {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // We'll also store the full name in the display name in Firebase Auth
        // Wait, updateProfile can be called here:
        // but we can also handle it by saving to a profile record later.
        
        // Send email verification
        await sendEmailVerification(user);
        
        return {
          uid: user.uid,
          email: user.email || '',
          emailVerified: user.emailVerified,
          displayName: fullName,
        };
      } catch (error: any) {
        throw new Error(getFriendlyErrorMessage(error.code));
      }
    } else {
      // Simulated SignUp
      try {
        const usersJson = await AsyncStorage.getItem(SIM_USERS_KEY);
        const users: SimUser[] = usersJson ? JSON.parse(usersJson) : [];
        
        // Check if email already in use
        if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
          throw new Error(getFriendlyErrorMessage('auth/email-already-in-use'));
        }
        
        const newUser: SimUser = {
          uid: Math.random().toString(36).substring(2, 15),
          email: email.toLowerCase(),
          fullName,
          emailVerified: false, // Must be verified
          password, // stored locally for simulation check
          setupComplete: false,
          createdAt: new Date().toISOString(),
        };
        
        users.push(newUser);
        await AsyncStorage.setItem(SIM_USERS_KEY, JSON.stringify(users));
        
        // Log in the user but unverified
        await AsyncStorage.setItem(SIM_CURRENT_USER_KEY, JSON.stringify(newUser));
        
        const authed: AuthUser = {
          uid: newUser.uid,
          email: newUser.email,
          emailVerified: newUser.emailVerified,
          displayName: newUser.fullName,
        };
        
        notifyListeners(authed);
        return authed;
      } catch (e: any) {
        throw new Error(e.message || 'Registration failed.');
      }
    }
  },

  // Log in
  async login(email: string, password: string): Promise<AuthUser> {
    if (isFirebaseConfigured && auth) {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        return {
          uid: user.uid,
          email: user.email || '',
          emailVerified: user.emailVerified,
          displayName: user.displayName || '',
        };
      } catch (error: any) {
        throw new Error(getFriendlyErrorMessage(error.code));
      }
    } else {
      // Simulated Login
      try {
        const usersJson = await AsyncStorage.getItem(SIM_USERS_KEY);
        const users: SimUser[] = usersJson ? JSON.parse(usersJson) : [];
        
        const matchedUser = users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        
        if (!matchedUser) {
          throw new Error('Incorrect password or email. Please try again.');
        }
        
        await AsyncStorage.setItem(SIM_CURRENT_USER_KEY, JSON.stringify(matchedUser));
        
        const authed: AuthUser = {
          uid: matchedUser.uid,
          email: matchedUser.email,
          emailVerified: matchedUser.emailVerified,
          displayName: matchedUser.fullName,
        };
        
        notifyListeners(authed);
        return authed;
      } catch (e: any) {
        throw new Error(e.message || 'Login failed.');
      }
    }
  },

  // Sign out
  async logout(): Promise<void> {
    if (isFirebaseConfigured && auth) {
      try {
        await firebaseSignOut(auth);
        notifyListeners(null);
      } catch (error: any) {
        throw new Error(getFriendlyErrorMessage(error.code));
      }
    } else {
      await AsyncStorage.removeItem(SIM_CURRENT_USER_KEY);
      notifyListeners(null);
    }
  },

  // Send verification email
  async sendVerification(): Promise<void> {
    if (isFirebaseConfigured && auth) {
      try {
        if (auth.currentUser) {
          await sendEmailVerification(auth.currentUser);
        } else {
          throw new Error('No user is currently logged in.');
        }
      } catch (error: any) {
        throw new Error(getFriendlyErrorMessage(error.code));
      }
    } else {
      // Simulated verification email send - we do nothing except log
      console.log('Simulated verification email sent!');
    }
  },

  // Password reset email
  async resetPassword(email: string): Promise<void> {
    if (isFirebaseConfigured && auth) {
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (error: any) {
        throw new Error(getFriendlyErrorMessage(error.code));
      }
    } else {
      // Simulated reset password
      const usersJson = await AsyncStorage.getItem(SIM_USERS_KEY);
      const users: SimUser[] = usersJson ? JSON.parse(usersJson) : [];
      const userExists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
      
      if (!userExists) {
        throw new Error('No account found with this email.');
      }
      console.log(`Simulated password reset email sent to: ${email}`);
    }
  },

  // Reload current user to sync verification status
  async reloadUser(): Promise<AuthUser | null> {
    if (isFirebaseConfigured && auth) {
      try {
        if (auth.currentUser) {
          await reload(auth.currentUser);
          const u = auth.currentUser;
          const authed: AuthUser = {
            uid: u.uid,
            email: u.email || '',
            emailVerified: u.emailVerified,
            displayName: u.displayName || '',
          };
          notifyListeners(authed);
          return authed;
        }
        return null;
      } catch (error: any) {
        throw new Error(getFriendlyErrorMessage(error.code));
      }
    } else {
      // Simulated Reload (we automatically verify the email during reload in simulation mode so users can pass onboarding instantly!)
      const currentUserJson = await AsyncStorage.getItem(SIM_CURRENT_USER_KEY);
      if (currentUserJson) {
        const u = JSON.parse(currentUserJson) as SimUser;
        u.emailVerified = true; // Auto-verify on button press for local simulation ease
        
        // Update user in current and user list
        await AsyncStorage.setItem(SIM_CURRENT_USER_KEY, JSON.stringify(u));
        
        const usersJson = await AsyncStorage.getItem(SIM_USERS_KEY);
        const users: SimUser[] = usersJson ? JSON.parse(usersJson) : [];
        const index = users.findIndex((user) => user.uid === u.uid);
        if (index !== -1) {
          users[index].emailVerified = true;
          await AsyncStorage.setItem(SIM_USERS_KEY, JSON.stringify(users));
        }
        
        const authed: AuthUser = {
          uid: u.uid,
          email: u.email,
          emailVerified: u.emailVerified,
          displayName: u.fullName,
        };
        notifyListeners(authed);
        return authed;
      }
      return null;
    }
  },

  // Check if current user setup is complete
  async isUserSetupComplete(uid: string): Promise<boolean> {
    const key = `lifeos_setup_complete_${uid}`;
    const status = await AsyncStorage.getItem(key);
    return status === 'true';
  },

  // Mark setup as complete
  async markUserSetupComplete(uid: string): Promise<void> {
    const key = `lifeos_setup_complete_${uid}`;
    await AsyncStorage.setItem(key, 'true');
    
    if (!isFirebaseConfigured) {
      // update simulated current user state
      const currentUserJson = await AsyncStorage.getItem(SIM_CURRENT_USER_KEY);
      if (currentUserJson) {
        const u = JSON.parse(currentUserJson) as SimUser;
        u.setupComplete = true;
        await AsyncStorage.setItem(SIM_CURRENT_USER_KEY, JSON.stringify(u));
      }
    }
  }
};
