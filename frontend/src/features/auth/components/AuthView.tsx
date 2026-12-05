import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  loginSchema,
  registrationSchema,
  type LoginFormValues,
  type RegistrationFormValues,
} from "../schemas/auth.schemas";
import { signIn, signUp } from "../store/auth-slice";
import { useAppDispatch, useAppSelector } from "../../../app/store/hooks";
import { ROUTES } from "../../../constants/route.constants";
import type { UserRole } from "../types/auth.types";

type Portal = UserRole;
export function AuthView({
  portal,
  mode,
}: {
  portal: Portal;
  mode: "login" | "register";
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  const busy = auth.isLoading;
  const navigate = useNavigate();
  const location = useLocation();
  const registerMode = mode === "register";
  const admin = portal === "super_admin";
  useEffect(() => {
    if (auth.isInitialized && auth.isAuthenticated && auth.user) {
      navigate(
        auth.user.role === "super_admin"
          ? ROUTES.superAdminDashboard
          : ROUTES.employeeDashboard,
        { replace: true },
      );
    }
  }, [auth.isAuthenticated, auth.isInitialized, auth.user, navigate]);
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const registerForm = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });
  const emailField = registerMode
    ? registerForm.register("email")
    : loginForm.register("email");
  const passwordField = registerMode
    ? registerForm.register("password")
    : loginForm.register("password");
  async function onLogin(values: LoginFormValues) {
    setApiError("");
    try {
      const user = await dispatch(signIn({ payload: values, portal })).unwrap();
      if (user.role !== portal) {
        setApiError("This account does not have access to this portal.");
        return;
      }
      const from = (location.state as { from?: { pathname?: string } } | null)
        ?.from?.pathname;
      navigate(
        from || (admin ? ROUTES.superAdminDashboard : ROUTES.employeeDashboard),
        { replace: true },
      );
    } catch {
      setApiError("We couldn't sign you in. Check your details and try again.");
    }
  }
  async function onRegister(values: RegistrationFormValues) {
    setApiError("");
    try {
      const user = await dispatch(signUp(values)).unwrap();
      if (user.role !== "employee") {
        setApiError("Registration is available to invited employees only.");
        return;
      }
      navigate(ROUTES.employeeDashboard, { replace: true });
    } catch {
      setApiError(
        "Registration couldn't be completed. Use the email address invited by your administrator.",
      );
    }
  }
  const form = registerMode ? registerForm : loginForm;
  const submit = registerMode
    ? registerForm.handleSubmit(onRegister)
    : loginForm.handleSubmit(onLogin);
  const passwordError = registerMode
    ? registerForm.formState.errors.password?.message
    : loginForm.formState.errors.password?.message;
  const emailError = form.formState.errors.email?.message;
  return (
    <div className="auth-screen">
      <div className="auth-top-brand">
        <span className="brand-mark">N</span>
        <span>northstar</span>
      </div>
      <div className="auth-card">
        <div className="auth-icon">
          <ShieldCheck size={21} />
        </div>
        <p className="eyebrow">
          {admin ? "NORTHSTAR · ADMINISTRATION" : "NORTHSTAR · EMPLOYEE PORTAL"}
        </p>
        <h1>{registerMode ? "Set up your account" : "Welcome back"}</h1>
        <p className="auth-subtitle">
          {registerMode
            ? "Create your employee account using the email address shared by your administrator."
            : admin
              ? "Sign in to manage your people and workspace."
              : "Sign in to continue to your personal workspace."}
        </p>
        {apiError && (
          <div className="form-alert" role="alert">
            {apiError}
          </div>
        )}
        <form onSubmit={(event) => void submit(event)} noValidate>
          <label className="field-label" htmlFor="email">
            Work email
          </label>
          <div className={`input-wrap ${emailError ? "invalid" : ""}`}>
            <Mail size={17} />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              {...emailField}
            />
          </div>
          {emailError && <p className="field-error">{emailError}</p>}
          <div className="field-label-row">
            <label className="field-label" htmlFor="password">
              Password
            </label>
            {!registerMode && (
              <a
                className="text-link small-link"
                href="mailto:support@northstar.example?subject=Password%20reset"
              >
                Forgot password?
              </a>
            )}
          </div>
          <div className={`input-wrap ${passwordError ? "invalid" : ""}`}>
            <LockKeyhole size={17} />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={registerMode ? "new-password" : "current-password"}
              placeholder={
                registerMode ? "At least 12 characters" : "Enter your password"
              }
              {...passwordField}
            />
            <button
              className="input-action"
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {passwordError && <p className="field-error">{passwordError}</p>}
          {registerMode && (
            <>
              <label className="field-label" htmlFor="confirmPassword">
                Confirm password
              </label>
              <div
                className={`input-wrap ${registerForm.formState.errors.confirmPassword ? "invalid" : ""}`}
              >
                <LockKeyhole size={17} />
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  {...registerForm.register("confirmPassword")}
                />
              </div>
              {registerForm.formState.errors.confirmPassword && (
                <p className="field-error">
                  {registerForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </>
          )}
          {registerMode && (
            <p className="invite-note">
              <UserRound size={16} /> Registration is restricted to
              administrator-invited email addresses.
            </p>
          )}
          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={busy}
          >
            {busy
              ? "Please wait…"
              : registerMode
                ? "Create account"
                : "Sign in"}
            <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="auth-switch">
          {registerMode ? "Already registered?" : ""}{" "}
          {registerMode ? (
            <Link to={ROUTES.employeeLogin}>Sign in</Link>
          ) : (
            !admin && (
              <>
                First time here?{" "}
                <Link to={ROUTES.employeeRegister}>Create your account</Link>
              </>
            )
          )}
        </p>
        <div className="auth-footer">
          <span>
            <LockKeyhole size={13} /> Protected with secure session
            authentication
          </span>
        </div>
      </div>
      <p className="copyright">
        © 2025 Northstar People Systems <span>·</span> Privacy <span>·</span>{" "}
        Terms
      </p>
    </div>
  );
}
