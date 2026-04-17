import { useSpeechSynthesis } from 'react-speech-kit';

export const useTextToSpeech = () => {
  const { speak, voices, speaking, supported } = useSpeechSynthesis();

  const speakText = (text, language) => {
    const voice = voices.find(v => v.lang.startsWith(language)) || voices[0];
    speak({ text, voice });
  };

  return {
    speakText,
    speaking,
    supported
  };
};