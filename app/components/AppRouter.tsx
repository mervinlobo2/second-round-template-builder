"use client";

import { useApp } from "../store";
import LoginScreen from "./LoginScreen";
import AppShell from "./AppShell";
import DesignerDashboard from "./DesignerDashboard";
import ApproverDashboard from "./ApproverDashboard";
import LegalDashboard from "./LegalDashboard";
import ValidatorDashboard from "./ValidatorDashboard";
import TemplateBuilder from "./TemplateBuilder";
import ReviewScreen from "./ReviewScreen";
import ValidationScreen from "./ValidationScreen";
import OutputScreen from "./OutputScreen";

export default function AppRouter() {
  const { user, screen, selectedTemplateId } = useApp();

  if (!user || screen === "login") {
    return <LoginScreen />;
  }

  const renderContent = () => {
    switch (screen) {
      case "dashboard":
        if (user.role === "designer") return <DesignerDashboard />;
        if (user.role === "legal")    return <LegalDashboard />;
        if (user.role === "validator") return <ValidatorDashboard />;
        return null;
      case "template-builder":
        return <TemplateBuilder />;
      case "template-edit":
        return <TemplateBuilder editId={selectedTemplateId} />;
      case "review":
        return <ReviewScreen />;
      case "validation":
        return <ValidationScreen />;
      case "output":
        return <OutputScreen />;
      default:
        return <DesignerDashboard />;
    }
  };

  return <AppShell>{renderContent()}</AppShell>;
}
