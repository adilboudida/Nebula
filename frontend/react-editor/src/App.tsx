import React, { useState, useEffect } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { SceneProvider } from "./contexts/SceneContext";
import { ToastProvider } from "./contexts/ToastContext";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import SceneEditor from "./components/SceneEditor";
import SceneBrowser from "./components/SceneBrowser";
import socketService from "./services/socket";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#6366f1",
      light: "#818cf8",
      dark: "#4f46e5",
    },
    secondary: {
      main: "#ec4899",
      light: "#f472b6",
      dark: "#db2777",
    },
    background: {
      default: "#f8fafc",
      paper: "#ffffff",
    },
    text: {
      primary: "#1e293b",
      secondary: "#64748b",
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 500,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        },
      },
    },
  },
});

const AppContent: React.FC = () => {
  const { user, token } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [currentView, setCurrentView] = useState<"browser" | "editor">("browser");

  useEffect(() => {
    if (token) {
      socketService.connect(token);
    } else {
      socketService.disconnect();
    }

    return () => {
      socketService.disconnect();
    };
  }, [token]);

  if (!user) {
    return isRegistering ? (
      <RegisterForm onSwitchToLogin={() => setIsRegistering(false)} />
    ) : (
      <LoginForm onSwitchToRegister={() => setIsRegistering(true)} />
    );
  }

  return (
    <SceneProvider>
      {currentView === "browser" ? (
        <SceneBrowser onOpenScene={() => setCurrentView("editor")} />
      ) : (
        <SceneEditor onBackToBrowser={() => setCurrentView("browser")} />
      )}
    </SceneProvider>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
