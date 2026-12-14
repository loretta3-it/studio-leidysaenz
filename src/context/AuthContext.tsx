import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import type { MemberDoc } from "../config/cmsSchema";
import { evaluateAdminAccess } from "../lib/adminAuth";
import {
  getFirebaseAuth,
  getFirebaseDb,
  isFirebaseConfigured,
  TENANT_ID,
} from "../lib/firebase";

export type AuthStatus =
  | "loading"
  | "unauthenticated"
  | "unauthorized"
  | "authenticated";

export interface AuthContextValue {
  readonly status: AuthStatus;
  readonly user: User | null;
  readonly member: MemberDoc | null;
  readonly authError: string | null;
  readonly login: (email: string, password: string) => Promise<void>;
  readonly logout: () => Promise<void>;
  readonly requestPasswordReset: (email: string) => Promise<void>;
  readonly clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Correo o contraseña incorrectos. Verifica tus datos e intenta nuevamente.";
    case "auth/invalid-email":
      return "El formato del correo electrónico no es válido.";
    case "auth/too-many-requests":
      return "Demasiados intentos fallidos. Espera unos minutos o restablece tu contraseña.";
    case "auth/network-request-failed":
      return "Sin conexión con el servidor. Verifica tu conexión a internet.";
    default:
      return "No fue posible iniciar sesión. Intenta nuevamente.";
  }
}

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [member, setMember] = useState<MemberDoc | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setStatus("unauthenticated");
      setAuthError(
        "Firebase no está configurado en este entorno. Revisa tu archivo .env.local."
      );
      return;
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!isMounted) return;

      if (!firebaseUser) {
        setUser(null);
        setMember(null);
        setStatus("unauthenticated");
        return;
      }

      setStatus("loading");

      try {
        const tokenResult = await firebaseUser.getIdTokenResult(true);
        const memberSnap = await getDoc(
          doc(db, "tenants", TENANT_ID, "members", firebaseUser.uid)
        );
        const evaluation = evaluateAdminAccess(
          tokenResult.claims,
          memberSnap.exists() ? memberSnap.data() : null
        );

        if (!isMounted) return;

        if (!evaluation.authorized || !evaluation.member) {
          await signOut(auth);
          if (!isMounted) return;
          setUser(null);
          setMember(null);
          setAuthError(evaluation.reason ?? "Acceso administrativo denegado.");
          setStatus("unauthorized");
          return;
        }

        setUser(firebaseUser);
        setMember(evaluation.member);
        setAuthError(null);
        setStatus("authenticated");
      } catch {
        if (!isMounted) return;
        await signOut(auth).catch(() => undefined);
        setUser(null);
        setMember(null);
        setAuthError("No fue posible validar los permisos de acceso.");
        setStatus("unauthorized");
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    if (!isFirebaseConfigured()) {
      const msg = "Firebase no está configurado en este entorno.";
      setAuthError(msg);
      throw new Error(msg);
    }

    try {
      const auth = getFirebaseAuth();
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const friendly = mapFirebaseAuthError(err);
      setAuthError(friendly);
      throw new Error(friendly);
    }
  }, []);

  const logout = useCallback(async () => {
    if (!isFirebaseConfigured()) return;
    const auth = getFirebaseAuth();
    await signOut(auth);
    setUser(null);
    setMember(null);
    setAuthError(null);
    setStatus("unauthenticated");
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    if (!isFirebaseConfigured()) {
      throw new Error("Firebase no está configurado en este entorno.");
    }
    try {
      const auth = getFirebaseAuth();
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const friendly = mapFirebaseAuthError(err);
      setAuthError(friendly);
      throw new Error(friendly);
    }
  }, []);

  const clearError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      member,
      authError,
      login,
      logout,
      requestPasswordReset,
      clearError,
    }),
    [status, user, member, authError, login, logout, requestPasswordReset, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return ctx;
}