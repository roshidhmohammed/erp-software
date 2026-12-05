import { AuthView } from "../components/AuthView";
import type { UserRole } from "../types/auth.types";
export function LoginPage({ portal }: { portal: UserRole }) { return <AuthView portal={portal} mode="login" />; }
