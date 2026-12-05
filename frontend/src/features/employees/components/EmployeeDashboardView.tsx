import { CalendarDays, ChevronRight, CircleHelp, FileText, Megaphone, ShieldCheck } from "lucide-react";
import { PortalLayout } from "../../../components/layouts/PortalLayout";
import { useAppSelector } from "../../../app/store/hooks";

export function EmployeeDashboardView() {
  const user = useAppSelector((state) => state.auth.user);
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const month = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date());
  return <PortalLayout portal="employee"><div className="page-heading employee-welcome"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Good morning, {firstName} <span className="wave">✳</span></h1><p className="page-subtitle">Your work, updates, and resources all in one place.</p></div><span className="date-chip"><CalendarDays size={16} /> {month}</span></div>
    <section className="employee-hero"><div className="hero-copy"><span className="hero-kicker"><Megaphone size={14} /> FROM YOUR PEOPLE TEAM</span><h2>Welcome to your new workspace.</h2><p>We’re glad you’re here. Explore your resources and keep an eye out for updates from your team.</p><a href="mailto:people@northstar.example" className="hero-link">Meet your people team <ChevronRight size={16} /></a></div><div className="hero-art" aria-hidden="true"><div className="art-sun"/><div className="art-card art-card-back"/><div className="art-card art-card-front"><span className="art-lines"/><span className="art-dot"/></div><div className="art-orbit"/></div></section>
    <div className="employee-grid"><section className="panel employee-panel"><div className="panel-heading"><div><h2>Getting started</h2><p>A few helpful next steps</p></div><span className="soft-count">2 items</span></div><a className="resource-row" href="mailto:people@northstar.example?subject=Employee%20handbook"><span className="resource-icon blue"><FileText size={18} /></span><span className="resource-copy"><strong>Read the employee handbook</strong><small>Learn about policies and benefits</small></span><ChevronRight size={17} /></a><a className="resource-row" href="mailto:people@northstar.example"><span className="resource-icon green"><CircleHelp size={18} /></span><span className="resource-copy"><strong>Need help getting set up?</strong><small>Contact your people team</small></span><ChevronRight size={17} /></a></section>
      <section className="panel security-panel"><span className="security-illustration"><ShieldCheck size={24} /></span><p className="eyebrow">ACCOUNT SECURITY</p><h2>Your account is protected</h2><p>You’re signed in with a secure session. Sign out when using a shared device.</p><div className="security-status"><span className="secure-dot" /> Session active</div></section></div>
    <footer className="employee-footer">Need a hand? <a href="mailto:people@northstar.example">Contact the people team</a><span>·</span> Your employee portal</footer>
  </PortalLayout>;
}
