import React, { useState, useCallback, useRef, useEffect } from 'react';
import svgPaths from '../imports/svg-io5bkn6imj';
import {
  INSTRUMENTS,
  INSTRUMENT_LABELS,
  STEPS,
  type Pattern,
  type InstrumentName,
  createEmptyPattern,
  playInstrument,
} from './components/audio-engine';
import { AuthProvider, useAuth } from './components/auth-context';
import { AuthModal } from './components/auth-modal';
import { supabase } from './components/supabase-client';

function Navbar({ onSignUp, onLogIn }: { onSignUp: () => void; onLogIn: () => void }) {
  const { user, signOut, loading } = useAuth();
  return (
    <div className="bg-[#18181b] relative shrink-0 w-full">
      <div className="flex flex-row items-center justify-end overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex items-center justify-between px-[40px] py-[24px] relative w-full">
          <a href="/privacy.html" className="text-[#9f9fa9] hover:text-[#f1f5f9] font-['Inter:Medium',sans-serif] text-[14px] transition-colors shrink-0" target="_blank" rel="noopener noreferrer">Privacy</a>
          <div className="content-stretch flex gap-[8px] items-center justify-end relative shrink-0">
            {loading ? (
              <p className="font-['Inter:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#9f9fa9] text-[14px]">Loading...</p>
            ) : user ? (
              <>
                <p className="font-['Inter:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#9f9fa9] text-[14px] mr-[8px]">
                  {user.user_metadata?.name || user.email}
                </p>
                <button
                  onClick={() => signOut()}
                  className="content-stretch flex gap-[8px] items-center justify-center p-[8px] relative shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <p className="font-['Geist:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#f1f5f9] text-[16px]">Log Out</p>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={onSignUp}
                  className="bg-[#8200db] content-stretch flex gap-[4px] items-center justify-center p-[8px] relative rounded-[8px] shrink-0 cursor-pointer hover:bg-[#9a1aef] transition-colors"
                >
                  <div aria-hidden="true" className="absolute border border-[#ad46ff] border-solid inset-0 pointer-events-none rounded-[8px]" />
                  <p className="font-['Geist:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#f8fafc] text-[16px]">Sign Up</p>
                </button>
                <button
                  onClick={onLogIn}
                  className="content-stretch flex gap-[8px] items-center justify-center p-[8px] relative shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <p className="font-['Geist:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#f1f5f9] text-[16px]">Log In</p>
                </button>
              </>
            )}
          </div>
          <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#8200db] content-stretch flex items-center justify-center left-1/2 px-[16px] py-[4px] top-[calc(50%+1px)]">
            <p className="font-['Inter:Black_Italic',sans-serif] font-black italic leading-[normal] relative shrink-0 text-[#f8fafc] text-[36px]">Super Beats</p>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border-[#3f3f47] border-b border-solid inset-0 pointer-events-none" />
    </div>
  );
}

interface GridCellProps {
  active: boolean;
  isCurrentStep: boolean;
  onToggleStep: (instrument: InstrumentName, step: number) => void;
  instrument: InstrumentName;
  step: number;
}

const GridCell = React.memo(function GridCell({ active, isCurrentStep, onToggleStep, instrument, step }: GridCellProps) {
  const baseColor = step % 2 === 0 ? '#3f3f47' : '#18181b';
  const activeColor = '#8200db';
  const currentStepHighlight = isCurrentStep ? 'ring-2 ring-[#ad46ff] ring-offset-1 ring-offset-[#18181b]' : '';

  return (
    <div
      className={`relative rounded-[8px] shrink-0 size-[40px] cursor-pointer transition-all duration-75 select-none ${currentStepHighlight} ${active ? 'scale-95' : 'hover:opacity-80'}`}
      style={{ backgroundColor: active ? activeColor : baseColor }}
      onClick={() => onToggleStep(instrument, step)}
    >
      <div
        aria-hidden="true"
        className="absolute border border-solid inset-0 pointer-events-none rounded-[8px]"
        style={{ borderColor: active ? '#ad46ff' : '#4a5565' }}
      />
    </div>
  );
});

interface BeatMakerProps {
  pattern: Pattern;
  setPattern: React.Dispatch<React.SetStateAction<Pattern>>;
  tempo: number;
  setTempo: (t: number) => void;
  isPlaying: boolean;
  setIsPlaying: (p: boolean) => void;
  currentStep: number;
}

function PlaybackTools({
  tempo,
  setTempo,
  isPlaying,
  setIsPlaying,
  onSave,
  onOpen,
  onNew,
}: {
  tempo: number;
  setTempo: (t: number) => void;
  isPlaying: boolean;
  setIsPlaying: (p: boolean) => void;
  onSave: () => void;
  onOpen: () => void;
  onNew: () => void;
}) {
  return (
    <div className="bg-[#18181b] relative rounded-tl-[12px] rounded-tr-[12px] shrink-0 w-full">
      <div className="overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex items-start justify-between px-[40px] py-[16px] relative w-full">
          {/* Left toolbar */}
          <div className="content-stretch flex gap-[40px] items-center relative shrink-0">
            <div className="content-stretch flex gap-[8px] items-center relative shrink-0">
              <p className="font-['Inter:Medium',sans-serif] font-medium leading-[normal] not-italic relative shrink-0 text-[#f1f5f9] text-[16px]">Tempo</p>
              <div className="bg-[#27272a] content-stretch flex items-center justify-center px-[16px] py-[4px] relative rounded-[2px] shrink-0">
                <div aria-hidden="true" className="absolute border border-[#3f3f47] border-solid inset-0 pointer-events-none rounded-[2px]" />
                <input
                  type="number"
                  min={40}
                  max={300}
                  value={tempo}
                  onChange={(e) => setTempo(Math.max(40, Math.min(300, Number(e.target.value) || 120)))}
                  className="bg-transparent font-['Inter:Medium',sans-serif] font-medium leading-[normal] not-italic text-[#f1f5f9] text-[16px] w-[48px] text-center outline-none border-none appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield]"
                />
              </div>
            </div>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`${isPlaying ? 'bg-[#dc2626]' : 'bg-[#8200db]'} content-stretch flex gap-[4px] items-center justify-center p-[8px] relative rounded-[8px] shrink-0 cursor-pointer hover:opacity-90 transition-all`}
            >
              <div aria-hidden="true" className={`absolute border ${isPlaying ? 'border-[#f87171]' : 'border-[#ad46ff]'} border-solid inset-0 pointer-events-none rounded-[8px]`} />
              <div className="overflow-clip relative shrink-0 size-[20px]">
                <div className="absolute inset-[12.5%]">
                  <div className="absolute inset-[-5%]">
                    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16.5 16.5">
                      <g>
                        <path d={svgPaths.p3031a300} stroke="var(--stroke-0, #F8FAFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                        {isPlaying ? (
                          <rect x="5.5" y="5.5" width="5.5" height="5.5" fill="#F8FAFC" rx="0.5" />
                        ) : (
                          <path d={svgPaths.p2aad7200} stroke="var(--stroke-0, #F8FAFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                        )}
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
              <p className="font-['Geist:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#f8fafc] text-[16px]">
                {isPlaying ? 'Stop' : 'Playback'}
              </p>
            </button>
          </div>
          {/* Right toolbar */}
          <div className="content-stretch flex gap-[16px] items-center relative shrink-0">
            <button onClick={onSave} className="content-stretch flex gap-[8px] items-center justify-center p-[8px] relative shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
              <div className="bg-[#27272a] content-stretch flex items-center p-[4px] relative rounded-[4px] shrink-0">
                <div aria-hidden="true" className="absolute border border-[#3f3f47] border-solid inset-0 pointer-events-none rounded-[4px]" />
                <div className="overflow-clip relative rounded-[4px] shrink-0 size-[20px]">
                  <div className="absolute inset-[18.75%_9.38%]">
                    <div className="absolute inset-[-6%_-4.62%]">
                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 17.75 14">
                        <path d={svgPaths.pb0ea00} stroke="var(--stroke-0, #99A1AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              <p className="font-['Geist:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#f1f5f9] text-[16px]">Save Beat</p>
            </button>
            <button onClick={onOpen} className="content-stretch flex gap-[8px] items-center justify-center p-[8px] relative shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
              <div className="bg-[#27272a] content-stretch flex items-center p-[4px] relative rounded-[4px] shrink-0">
                <div aria-hidden="true" className="absolute border border-[#3f3f47] border-solid inset-0 pointer-events-none rounded-[4px]" />
                <div className="overflow-clip relative rounded-[4px] shrink-0 size-[20px]">
                  <div className="absolute inset-[15.63%_7.68%]">
                    <div className="absolute inset-[-5.45%_-4.43%]">
                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.4272 15.25">
                        <path d={svgPaths.p14df6180} stroke="var(--stroke-0, #99A1AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              <p className="font-['Geist:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#f1f5f9] text-[16px]">Open Beat</p>
            </button>
            <button onClick={onNew} className="content-stretch flex gap-[8px] items-center justify-center p-[8px] relative shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
              <div className="bg-[#27272a] content-stretch flex items-center p-[4px] relative rounded-[4px] shrink-0">
                <div aria-hidden="true" className="absolute border border-[#3f3f47] border-solid inset-0 pointer-events-none rounded-[4px]" />
                <div className="overflow-clip relative rounded-[4px] shrink-0 size-[20px]">
                  <div className="absolute inset-[9.38%_15.63%]">
                    <div className="absolute inset-[-4.62%_-5.45%]">
                      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15.25 17.75">
                        <path d={svgPaths.p2543cf1} stroke="var(--stroke-0, #99A1AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              <p className="font-['Geist:Medium',sans-serif] font-medium leading-[normal] relative shrink-0 text-[#f1f5f9] text-[16px]">New Beat</p>
            </button>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border-2 border-[#3f3f47] border-solid inset-0 pointer-events-none rounded-tl-[12px] rounded-tr-[12px]" />
    </div>
  );
}

const BeatGrid = React.memo(function BeatGrid({ pattern, setPattern, currentStep, isPlaying }: {
  pattern: Pattern;
  setPattern: React.Dispatch<React.SetStateAction<Pattern>>;
  currentStep: number;
  isPlaying: boolean;
}) {
  const toggleStep = useCallback((instrument: InstrumentName, step: number) => {
    setPattern((prev) => {
      const newPattern = { ...prev };
      newPattern[instrument] = [...prev[instrument]];
      newPattern[instrument][step] = !newPattern[instrument][step];
      // Play sound on activation
      if (newPattern[instrument][step]) {
        playInstrument(instrument);
      }
      return newPattern;
    });
  }, [setPattern]);

  return (
    <div className="bg-[#18181b] relative shrink-0 w-full">
      <div className="content-stretch flex flex-col items-center overflow-clip py-[32px] relative rounded-[inherit] w-full">
        <div className="content-stretch flex gap-[24px] items-center relative shrink-0">
          {/* Track titles */}
          <div className="flex flex-row items-center self-stretch">
            <div className="content-stretch flex flex-col gap-[8px] h-full items-start relative shrink-0">
              <div className="content-stretch flex items-center justify-center p-[8px] relative shrink-0">
                <p className="font-['Inter:Medium',sans-serif] font-medium leading-[normal] not-italic relative shrink-0 text-[#3f3f47] text-[20px]">Tracks</p>
              </div>
              <div className="content-stretch flex flex-[1_0_0] flex-col items-start justify-between min-h-px min-w-px relative">
                {INSTRUMENTS.map((inst) => (
                  <div key={inst} className="relative shrink-0 w-full">
                    <div className="flex flex-row items-center size-full">
                      <div className="content-stretch flex items-center p-[8px] relative w-full">
                        <p className="font-['Inter:Medium',sans-serif] font-medium leading-[normal] not-italic relative shrink-0 text-[#9f9fa9] text-[20px] whitespace-nowrap">
                          {INSTRUMENT_LABELS[inst]}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Grid */}
          <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0">
            {/* Step numbers */}
            <div className="content-stretch flex gap-[16px] items-center relative shrink-0">
              {Array.from({ length: STEPS }, (_, i) => (
                <div
                  key={i}
                  className={`content-stretch flex flex-col items-center justify-center p-[8px] relative shrink-0 size-[40px] transition-colors duration-75 ${isPlaying && currentStep === i ? 'text-[#ad46ff]' : ''}`}
                >
                  <p className={`font-['Inter:Medium',sans-serif] font-medium leading-[normal] not-italic relative shrink-0 text-[16px] ${isPlaying && currentStep === i ? 'text-[#ad46ff]' : 'text-[#3f3f47]'}`}>
                    {i + 1}
                  </p>
                </div>
              ))}
            </div>
            {/* Instrument rows */}
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0">
              {INSTRUMENTS.map((inst) => (
                <div key={inst} className="content-stretch flex gap-[16px] items-center py-[8px] relative shrink-0">
                  {Array.from({ length: STEPS }, (_, step) => (
                    <GridCell
                      key={step}
                      active={pattern[inst][step]}
                      isCurrentStep={isPlaying && currentStep === step}
                      onToggleStep={toggleStep}
                      instrument={inst}
                      step={step}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border-[#3f3f47] border-b-2 border-l-2 border-r-2 border-solid inset-0 pointer-events-none" />
    </div>
  );
});

const MAX_BEAT_NAME_LENGTH = 100;

// Save/Load modal
function SaveModal({ onClose, onSave }: { onClose: () => void; onSave: (name: string) => Promise<{ error?: string }> }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a beat name.');
      return;
    }
    if (trimmed.length > MAX_BEAT_NAME_LENGTH) {
      setError(`Beat name must be ${MAX_BEAT_NAME_LENGTH} characters or less.`);
      return;
    }
    setError('');
    setSubmitting(true);
    const result = await onSave(trimmed);
    setSubmitting(false);
    if (result?.error) {
      setError(result.error);
    } else {
      setSaved(true);
      setTimeout(() => onClose(), 800);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose} onKeyDown={handleKeyDown} role="dialog" aria-modal="true" tabIndex={-1}>
      <div className="bg-[#27272a] rounded-[12px] p-[24px] min-w-[320px] border border-[#3f3f47]" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-[#f1f5f9] text-[20px] font-['Inter:Medium',sans-serif] font-medium mb-[16px]">Save Beat</h2>
        {saved ? (
          <p className="text-[#22c55e] font-['Inter:Medium',sans-serif] text-[16px] py-[24px] text-center">Saved!</p>
        ) : (
        <>
        <input
          type="text"
          placeholder="Beat name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-[#18181b] border border-[#3f3f47] rounded-[8px] px-[12px] py-[8px] text-[#f1f5f9] font-['Inter:Medium',sans-serif] text-[16px] outline-none focus:border-[#8200db] mb-[16px]"
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && name.trim() && !submitting && handleSubmit()}
        />
        {error && <p className="text-[#dc2626] font-['Inter:Medium',sans-serif] text-[14px] mb-[16px]">{error}</p>}
        <div className="flex gap-[8px] justify-end">
          <button onClick={onClose} className="px-[16px] py-[8px] text-[#9f9fa9] hover:text-[#f1f5f9] transition-colors cursor-pointer font-['Geist:Medium',sans-serif] font-medium text-[14px]">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || submitting}
            className="bg-[#8200db] px-[16px] py-[8px] rounded-[8px] text-[#f8fafc] hover:bg-[#9a1aef] transition-colors cursor-pointer font-['Geist:Medium',sans-serif] font-medium text-[14px] border border-[#ad46ff] disabled:opacity-50 disabled:cursor-not-allowed"
          >{submitting ? 'Saving...' : 'Save'}</button>
        </div>
        </>
        )}
      </div>
    </div>
  );
}

interface SavedBeat {
  id?: string;
  name: string;
  pattern: Pattern;
  tempo: number;
}

function OpenModal({ onClose, onLoad }: { onClose: () => void; onLoad: (beat: SavedBeat) => void }) {
  const [beats, setBeats] = useState<SavedBeat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [beatToDelete, setBeatToDelete] = useState<SavedBeat | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (beatToDelete) setBeatToDelete(null);
      else onClose();
    }
  };

  const fetchBeats = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('beats')
      .select('id, name, pattern, tempo')
      .order('created_at', { ascending: false });
    if (fetchError) {
      setError(fetchError.message);
      setBeats([]);
    } else {
      setBeats((data ?? []) as SavedBeat[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBeats();
  }, [fetchBeats]);

  const confirmDelete = useCallback(async (beat: SavedBeat) => {
    if (!beat.id) return;
    await supabase.from('beats').delete().eq('id', beat.id);
    setBeats((prev) => prev.filter((b) => b.id !== beat.id));
    setBeatToDelete(null);
  }, []);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => beatToDelete ? setBeatToDelete(null) : onClose()} onKeyDown={handleKeyDown} role="dialog" aria-modal="true" tabIndex={-1}>
      <div className="bg-[#27272a] rounded-[12px] p-[24px] min-w-[360px] max-h-[70vh] border border-[#3f3f47] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-[#f1f5f9] text-[20px] font-['Inter:Medium',sans-serif] font-medium mb-[16px]">Open Beat</h2>
        {loading ? (
          <p className="text-[#9f9fa9] font-['Inter:Medium',sans-serif] text-[14px] py-[16px] text-center">Loading...</p>
        ) : error ? (
          <div className="py-[16px] text-center">
            <p className="text-[#dc2626] font-['Inter:Medium',sans-serif] text-[14px] mb-[12px]">{error}</p>
            <button onClick={fetchBeats} className="text-[#ad46ff] hover:text-[#c77dff] font-['Geist:Medium',sans-serif] font-medium text-[14px] cursor-pointer">Retry</button>
          </div>
        ) : beats.length === 0 ? (
          <p className="text-[#9f9fa9] font-['Inter:Medium',sans-serif] text-[14px] py-[16px] text-center">No saved beats yet</p>
        ) : beatToDelete ? (
          <div className="py-[16px]">
            <p className="text-[#f1f5f9] font-['Inter:Medium',sans-serif] text-[14px] mb-[16px] text-center">
              Delete &quot;{beatToDelete.name}&quot;?
            </p>
            <div className="flex gap-[8px] justify-center">
              <button onClick={() => setBeatToDelete(null)} className="px-[16px] py-[8px] text-[#9f9fa9] hover:text-[#f1f5f9] transition-colors cursor-pointer font-['Geist:Medium',sans-serif] font-medium text-[14px]">Cancel</button>
              <button onClick={() => confirmDelete(beatToDelete)} className="px-[16px] py-[8px] bg-[#dc2626] rounded-[8px] text-[#f8fafc] hover:bg-[#ef4444] transition-colors cursor-pointer font-['Geist:Medium',sans-serif] font-medium text-[14px]">Delete</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-[8px] overflow-y-auto max-h-[400px]">
            {beats.map((beat) => (
              <div key={beat.id ?? beat.name} className="flex items-center justify-between bg-[#18181b] rounded-[8px] px-[12px] py-[10px] border border-[#3f3f47] hover:border-[#8200db] transition-colors group">
                <button
                  onClick={() => onLoad(beat)}
                  className="text-[#f1f5f9] font-['Inter:Medium',sans-serif] text-[16px] cursor-pointer flex-1 text-left hover:text-[#ad46ff] transition-colors"
                >
                  {beat.name}
                  <span className="text-[#9f9fa9] text-[12px] ml-[8px]">{beat.tempo} BPM</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setBeatToDelete(beat); }}
                  className="text-[#9f9fa9] hover:text-[#dc2626] transition-colors cursor-pointer ml-[8px] text-[14px]"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-end mt-[16px]">
          <button onClick={onClose} className="px-[16px] py-[8px] text-[#9f9fa9] hover:text-[#f1f5f9] transition-colors cursor-pointer font-['Geist:Medium',sans-serif] font-medium text-[14px]">Close</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const { user } = useAuth();
  const [pattern, setPattern] = useState<Pattern>(createEmptyPattern);
  const [tempo, setTempo] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null);
  const [authModalMessage, setAuthModalMessage] = useState<string | null>(null);

  const patternRef = useRef(pattern);
  patternRef.current = pattern;

  const tempoRef = useRef(tempo);
  tempoRef.current = tempo;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  // Keyboard shortcuts: Space = play/stop, Escape = close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sequencer loop using Web Audio scheduling
  useEffect(() => {
    if (!isPlaying) {
      setCurrentStep(-1);
      return;
    }

    let step = 0;
    let timerId: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (!isPlayingRef.current) return;

      setCurrentStep(step);

      // Play all active instruments for this step
      const pat = patternRef.current;
      for (const inst of INSTRUMENTS) {
        if (pat[inst][step]) {
          playInstrument(inst);
        }
      }

      step = (step + 1) % STEPS;
      const intervalMs = (60 / tempoRef.current / 4) * 1000; // 16th notes
      timerId = setTimeout(tick, intervalMs);
    };

    tick();

    return () => {
      clearTimeout(timerId);
      setCurrentStep(-1);
    };
  }, [isPlaying]);

  const handleSave = async (name: string) => {
    if (!user) return { error: 'Please log in to save beats.' };
    const { error } = await supabase.from('beats').insert({
      user_id: user.id,
      name,
      pattern,
      tempo,
    });
    if (error) return { error: error.message };
    return {};
  };

  const handleLoad = (beat: SavedBeat) => {
    setIsPlaying(false);
    setPattern(beat.pattern);
    setTempo(beat.tempo);
    setShowOpenModal(false);
  };

  const handleNew = () => {
    setIsPlaying(false);
    setPattern(createEmptyPattern());
    setTempo(120);
  };

  return (
    <div className="content-stretch flex flex-col items-center justify-center relative size-full">
      <Navbar
        onSignUp={() => { setAuthModalMessage(null); setAuthModal('signup'); }}
        onLogIn={() => { setAuthModalMessage(null); setAuthModal('login'); }}
      />
      <div className="bg-gradient-to-b flex-[1_0_0] from-[#09090b] min-h-px min-w-px relative to-[#18181b] to-[87.258%] w-full">
        <div className="overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-start px-[80px] py-[40px] relative size-full">
            <div className="content-stretch flex flex-col items-start relative shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)] shrink-0 w-full">
              <PlaybackTools
                tempo={tempo}
                setTempo={setTempo}
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
                onSave={() => {
                  if (user) setShowSaveModal(true);
                  else { setAuthModalMessage('Log in to save and load beats.'); setAuthModal('login'); }
                }}
                onOpen={() => {
                  if (user) setShowOpenModal(true);
                  else { setAuthModalMessage('Log in to save and load beats.'); setAuthModal('login'); }
                }}
                onNew={handleNew}
              />
              <BeatGrid
                pattern={pattern}
                setPattern={setPattern}
                currentStep={currentStep}
                isPlaying={isPlaying}
              />
            </div>
          </div>
        </div>
      </div>

      {showSaveModal && <SaveModal onClose={() => setShowSaveModal(false)} onSave={handleSave} />}
      {showOpenModal && <OpenModal onClose={() => setShowOpenModal(false)} onLoad={handleLoad} />}
      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => { setAuthModal(null); setAuthModalMessage(null); }}
          onSwitchMode={() => setAuthModal(authModal === 'login' ? 'signup' : 'login')}
          message={authModalMessage ?? undefined}
        />
      )}
    </div>
  );
}