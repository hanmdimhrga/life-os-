export function getFriendlyErrorMessage(errorCode: string): string {
  switch (errorCode) {
    // Auth errors
    case 'auth/email-already-in-use':
      return 'This email is already registered. Try logging in.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Your password must contain at least 8 characters.';
    case 'auth/user-not-found':
      return 'No account found with this email. Check the spelling or register.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many failed login attempts. Please try again later.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled. Please enable it in Firebase Console.';
    case 'auth/invalid-credential':
      return 'Invalid credentials. Please verify your email and password.';
    case 'auth/network-request-failed':
      return 'Connection problem. Your local data is safe. Try again when you are online.';
    
    default:
      return 'Something went wrong. Please check your connection and try again.';
  }
}
