import React from 'react';
import { WaxSealEmblem } from './BotanicalArt';

export type OpenerPhase = 'locked' | 'opening' | 'flap' | 'rise' | 'grow' | 'open';

interface EnvelopeOpenerProps {
  phase: OpenerPhase;
  groom: string;
  bride: string;
  eventSummary: string;
  onOpen: () => void;
}

export const EnvelopeOpener: React.FC<EnvelopeOpenerProps> = ({
  phase,
  groom,
  bride,
  eventSummary,
  onOpen,
}) => {
  if (phase === 'open') return null;

  const isIn = phase === 'locked' || phase === 'opening' || phase === 'flap' || phase === 'rise' || phase === 'grow';
  const isOpening = phase !== 'locked';
  const isFlap = phase === 'flap' || phase === 'rise' || phase === 'grow';
  const isGrow = phase === 'rise' || phase === 'grow';

  return (
    <>
      <div
        className={`env-back ${phase === 'grow' ? 'opacity-0' : 'opacity-100'}`}
        aria-hidden="true"
      />
      <div
        className={`opener-layer ${isIn ? 'is-in' : ''} ${isOpening ? 'is-opening' : ''} ${
          isFlap ? 'is-flap' : ''
        } ${isGrow ? 'is-grow' : ''}`}
      >
        <div className="flap flap-left">
          <div className="flap-inner" />
        </div>
        <div className="flap flap-right">
          <div className="flap-inner" />
        </div>
        <div className="flap flap-bottom">
          <div className="flap-inner" />
        </div>
        <div className="flap flap-top">
          <div className="flap-inner" />
        </div>

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3 sm:gap-4 px-4">
          <button
            type="button"
            onClick={onOpen}
            aria-label="Open the invitation"
            className="seal-btn mt-4 sm:mt-11 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#231D18]"
          >
            <WaxSealEmblem
              groomInitial={(groom.trim()[0] || 'A').toUpperCase()}
              brideInitial={bride.trim() ? bride.trim()[0].toUpperCase() : ''}
            />
          </button>
          <p className="tap-prompt caps-tracked tiny-label select-none">tap to open</p>
        </div>

        <p className="opener-foot caps-tracked tiny-label fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+20px)] sm:bottom-[calc(env(safe-area-inset-bottom)+28px)] px-4 text-center break-words">
          <span className="block sm:inline leading-relaxed sm:leading-normal">
            {bride.trim() ? (
              <>
                {groom} <span className="amp-editorial !text-[1em]">&amp;</span> {bride}
              </>
            ) : (
              groom
            )}
          </span>
          <span className="hidden sm:inline" aria-hidden="true">
            &nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
          <span className="block sm:inline leading-relaxed sm:leading-normal">{eventSummary}</span>
        </p>
      </div>
    </>
  );
};
