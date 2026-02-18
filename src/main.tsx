import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { ThemeProvider } from "./app/components/ThemeProvider.tsx";
import { AuthProvider } from "./app/components/AuthProvider.tsx";
import { ProfileProvider } from "./app/components/ProfileProvider.tsx";
import { UnreadMessagesProvider } from "./app/components/UnreadMessagesProvider.tsx";
import { NotificationsProvider } from "./app/components/NotificationsProvider.tsx";
import { OnlinePresenceProvider } from "./app/components/OnlinePresenceProvider.tsx";
import { AppRouter } from "./app/AppRouter.tsx";
import "./styles/index.css";

// provider hell but it works lol
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <ProfileProvider>
          <UnreadMessagesProvider>
            <NotificationsProvider>
              <OnlinePresenceProvider>
                <AppRouter />
              </OnlinePresenceProvider>
            </NotificationsProvider>
          </UnreadMessagesProvider>
        </ProfileProvider>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);
