import { Container, Theme } from "@radix-ui/themes";

import NotesWindow from "./components/notes/NotesWindow";
import { Route, Routes } from "react-router-dom";
import Profile from "./components/basic/Profile";
import CreatorMainWindow from "./components/studio/CreatorMainWindow";
import OnboardingCard from "./components/OnboardingCard";

const App = () => {
  const isNewUser = true;

  return (
    <Theme
      appearance="dark"
      accentColor="gray"
      grayColor="olive"
      radius="small"
    >
      <Container style={{ minHeight: "100vh", padding: "0" }}>
        <Routes>
          <Route
            path="/"
            element={isNewUser ? <OnboardingCard /> : <NotesWindow />}
          />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<p>Page not found</p>} />
          <Route path="/notes" element={<NotesWindow />} />
          <Route path="/c/:type/:id" element={<CreatorMainWindow />} />
        </Routes>
      </Container>
    </Theme>
  );
};

export default App;
