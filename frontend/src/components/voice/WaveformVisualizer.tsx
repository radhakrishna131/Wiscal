import React from 'react';

interface WaveformVisualizerProps {
  isListening: boolean;
  isProcessing?: boolean;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({ isListening, isProcessing }) => {
  const bars = [16, 28, 42, 24, 38, 48, 30, 44, 20, 36, 48, 22];

  return (
    <div className="flex items-center justify-center gap-1.5 h-14 px-4 my-2" aria-hidden="true">
      {bars.map((baseHeight, idx) => {
        let heightClass = 'h-3';
        if (isListening) {
          heightClass = 'animate-wave-bar';
        } else if (isProcessing) {
          heightClass = 'h-5 animate-pulse';
        }

        return (
          <span
            key={idx}
            className={`w-1.5 rounded-full bg-teal-600 dark:bg-teal-400 transition-all duration-300 ${heightClass}`}
            style={{
              height: isListening ? undefined : `${Math.min(baseHeight / 2.5, 30)}px`,
              animationDelay: `${(idx % 4) * 0.15}s`
            }}
          />
        );
      })}
    </div>
  );
};
