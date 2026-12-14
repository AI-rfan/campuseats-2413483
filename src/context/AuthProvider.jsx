import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase.js";
import { ensureUserProfile, subscribeToProfile } from "../services/users.js";
import { AuthContext } from "./auth-context.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true); // true until Firebase (and the profile) answers

  // Listen, don't ask: runs once on load and on every sign-in / sign-out.
  useEffect(() => {
    let stopProfile = () => {};
    let activeUid = null; // guards the await below against sign-out / account switches

    const stopAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      stopProfile();
      stopProfile = () => {};
      setUser(firebaseUser);

      if (!firebaseUser) {
        activeUid = null;
        setProfile(null);
        setLoading(false);
        return;
      }

      const uid = firebaseUser.uid;
      activeUid = uid;
      setProfile(null);
      setLoading(true); // wait for the role before showing role-based pages

      try {
        await ensureUserProfile(firebaseUser);
      } catch (err) {
        console.error(err);
      }

      // Sign-out or a different account took over while ensureUserProfile ran:
      // do not attach a listener for the old user.
      if (activeUid !== uid) return;

      stopProfile = subscribeToProfile(
        uid,
        (p) => {
          if (activeUid !== uid) return;
          setProfile(p);
          setLoading(false);
        },
        (err) => {
          if (activeUid !== uid) return;
          console.error(err);
          setLoading(false);
        },
      );
    });

    return () => {
      activeUid = null; // cancel any pending profile attach
      stopAuth();
      stopProfile();
    }; // two listeners, two cleanups
  }, []);

  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    await updateProfile(credential.user, { displayName: name });
    await ensureUserProfile(credential.user, name);
    setUser({ ...credential.user, displayName: name }); // show the name at once
  }
  
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }
  
  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider());
  }
  
  function logout() {
    return signOut(auth);
  }
  
  const role = profile?.role ?? null;
  const value = {
    user,
    profile,
    role,
    loading,
    register,
    login,
    loginWithGoogle,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
