import { StatusBar } from "expo-status-bar";
import MeditationList from "./src/screens/MeditationList";

export default function App() {
  return (
    <>
      <MeditationList />
      <StatusBar style="light" />
    </>
  );
}
