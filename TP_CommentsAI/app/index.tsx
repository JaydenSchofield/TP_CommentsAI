import { View } from "react-native";
import VoiceRecorder from './components/VoiceRecorder';

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <VoiceRecorder />
    </View>
  );
}
