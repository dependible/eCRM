import { Input, ALL_FORMATS, UrlSource } from "mediabunny";

export const getAudioDuration = async (src: string): Promise<number> => {
  const fullUrl = src.startsWith("http") 
    ? src 
    : `http://localhost:3000/${src.replace(/^public\//, "")}`;
    
  const input = new Input({
    formats: ALL_FORMATS,
    source: new UrlSource(fullUrl, {
      getRetryDelay: () => null,
    }),
  });

  const durationInSeconds = await input.computeDuration();
  return durationInSeconds;
};
