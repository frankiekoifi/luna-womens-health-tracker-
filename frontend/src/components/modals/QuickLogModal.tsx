import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getMoodInfo, getSymptomInfo } from '../../data/sampleData';
import type { MoodType, SymptomType } from '../../types';

const moods: MoodType[] = ['happy', 'excited', 'neutral', 'tired', 'sad', 'anxious', 'energetic', 'stressed'];
const quickSymptoms: SymptomType[] = ['cramps', 'headache', 'bloating', 'fatigue', 'back_pain', 'nausea', 'mood_swings', 'cravings'];

export const QuickLogModal: React.FC = () => {
  const { showLogModal, setShowLogModal, updateTodayLog, todayLog, navigate } = useApp();
  const [activeSection, setActiveSection] = useState<'main' | 'mood' | 'symptoms' | 'water' | 'sleep'>('main');
  const [selectedMood, setSelectedMood] = useState<MoodType | undefined>(todayLog?.mood);
  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomType[]>(todayLog?.symptoms || []);
  const [water, setWater] = useState(250);
  const [sleepHours, setSleepHours] = useState(7);

  const handleClose = () => {
    setShowLogModal(false);
    setActiveSection('main');
  };

  const saveMood = () => {
    if (selectedMood) updateTodayLog({ mood: selectedMood });
    handleClose();
  };

  const saveSymptoms = () => {
    updateTodayLog({ symptoms: selectedSymptoms });
    handleClose();
  };

  const saveWater = () => {
    updateTodayLog({ waterIntake: (todayLog?.waterIntake || 0) + water });
    handleClose();
  };

  const saveSleep = () => {
    updateTodayLog({ sleepHours });
    handleClose();
  };

  const toggleSymptom = (s: SymptomType) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const quickActions = [
    { id: 'mood', label: 'Log Mood', emoji: '😊', color: '#FFA726', section: 'mood' as const },
    { id: 'symptoms', label: 'Symptoms', emoji: '⚡', color: '#F06292', section: 'symptoms' as const },
    { id: 'water', label: 'Add Water', emoji: '💧', color: '#42A5F5', section: 'water' as const },
    { id: 'sleep', label: 'Log Sleep', emoji: '🌙', color: '#818CF8', section: 'sleep' as const },
    { id: 'period', label: 'Period Log', emoji: '🩸', color: '#E91E8C', nav: 'log' as const },
    { id: 'weight', label: 'Weight', emoji: '⚖️', color: '#CDB4DB', nav: 'weight' as const },
    { id: 'temp', label: 'Temperature', emoji: '🌡️', color: '#FF7043', nav: 'temperature' as const },
    { id: 'journal', label: 'Journal', emoji: '📔', color: '#66BB6A', nav: 'journal' as const },
  ];

  return (
    <AnimatePresence>
      {showLogModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
          onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="bg-white dark:bg-[#241529] rounded-t-3xl w-full max-w-lg shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-pink-100/50 dark:border-pink-900/20">
              <div>
                <h2 className="font-bold text-lg text-[#2D1B35] dark:text-white">
                  {activeSection === 'main' ? '✨ Quick Log' :
                   activeSection === 'mood' ? '😊 Log Mood' :
                   activeSection === 'symptoms' ? '⚡ Log Symptoms' :
                   activeSection === 'water' ? '💧 Add Water' : '🌙 Log Sleep'}
                </h2>
                <p className="text-xs text-[#A89AB8]">What would you like to track?</p>
              </div>
              <motion.button whileTap={{ scale: 0.9 }} onClick={handleClose}
                className="w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-950/30 flex items-center justify-center text-[#A89AB8]">
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="p-5 max-h-[70vh] overflow-y-auto">
              <AnimatePresence mode="wait">
                {activeSection === 'main' && (
                  <motion.div key="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="grid grid-cols-4 gap-3">
                    {quickActions.map((action, i) => (
                      <motion.button
                        key={action.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.04 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => {
                          if (action.nav) { navigate(action.nav); handleClose(); }
                          else if (action.section) setActiveSection(action.section);
                        }}
                        className="flex flex-col items-center gap-2 p-3 rounded-2xl transition-all"
                        style={{ background: `${action.color}15` }}
                      >
                        <span className="text-2xl">{action.emoji}</span>
                        <span className="text-[10px] font-semibold text-center leading-tight" style={{ color: action.color }}>
                          {action.label}
                        </span>
                      </motion.button>
                    ))}
                  </motion.div>
                )}

                {activeSection === 'mood' && (
                  <motion.div key="mood" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {moods.map(mood => {
                        const info = getMoodInfo(mood);
                        return (
                          <motion.button key={mood} whileTap={{ scale: 0.9 }}
                            onClick={() => setSelectedMood(mood)}
                            className="flex flex-col items-center gap-1 p-2.5 rounded-2xl border-2 transition-all"
                            style={{
                              borderColor: selectedMood === mood ? info.color : 'transparent',
                              background: selectedMood === mood ? `${info.color}20` : 'rgba(0,0,0,0.03)',
                            }}>
                            <span className="text-2xl">{info.emoji}</span>
                            <span className="text-[9px] font-semibold" style={{ color: selectedMood === mood ? info.color : '#A89AB8' }}>
                              {info.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => setActiveSection('main')} className="py-3 rounded-2xl bg-pink-50 text-[#F06292] font-semibold text-sm">← Back</button>
                      <motion.button whileTap={{ scale: 0.97 }} onClick={saveMood} disabled={!selectedMood}
                        className="py-3 rounded-2xl bg-gradient-to-r from-[#F06292] to-[#E91E8C] text-white font-semibold text-sm disabled:opacity-50">
                        Save Mood
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'symptoms' && (
                  <motion.div key="symptoms" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {quickSymptoms.map(symptom => {
                        const info = getSymptomInfo(symptom);
                        return (
                          <motion.button key={symptom} whileTap={{ scale: 0.9 }}
                            onClick={() => toggleSymptom(symptom)}
                            className="flex flex-col items-center gap-1 p-2.5 rounded-2xl border-2 transition-all"
                            style={{
                              borderColor: selectedSymptoms.includes(symptom) ? info.color : 'transparent',
                              background: selectedSymptoms.includes(symptom) ? `${info.color}20` : 'rgba(0,0,0,0.03)',
                            }}>
                            <span className="text-2xl">{info.emoji}</span>
                            <span className="text-[9px] font-semibold text-center leading-tight" style={{ color: selectedSymptoms.includes(symptom) ? info.color : '#A89AB8' }}>
                              {info.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => setActiveSection('main')} className="py-3 rounded-2xl bg-pink-50 text-[#F06292] font-semibold text-sm">← Back</button>
                      <motion.button whileTap={{ scale: 0.97 }} onClick={saveSymptoms}
                        className="py-3 rounded-2xl bg-gradient-to-r from-[#F06292] to-[#E91E8C] text-white font-semibold text-sm">
                        Save Symptoms
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'water' && (
                  <motion.div key="water" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                    <div className="text-center mb-6">
                      <div className="text-5xl mb-3">💧</div>
                      <p className="text-3xl font-bold text-blue-500">{water}ml</p>
                      <p className="text-xs text-[#A89AB8] mt-1">Quick add to today's intake</p>
                    </div>
                    <div className="flex gap-2 mb-4">
                      {[150, 250, 350, 500].map(amount => (
                        <motion.button key={amount} whileTap={{ scale: 0.9 }}
                          onClick={() => setWater(amount)}
                          className="flex-1 py-3 rounded-2xl text-sm font-bold transition-all"
                          style={{ background: water === amount ? '#42A5F5' : 'rgba(66,165,245,0.1)', color: water === amount ? 'white' : '#42A5F5' }}>
                          {amount}ml
                        </motion.button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => setActiveSection('main')} className="py-3 rounded-2xl bg-pink-50 text-[#F06292] font-semibold text-sm">← Back</button>
                      <motion.button whileTap={{ scale: 0.97 }} onClick={saveWater}
                        className="py-3 rounded-2xl bg-gradient-to-r from-blue-400 to-blue-500 text-white font-semibold text-sm">
                        Add Water 💧
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'sleep' && (
                  <motion.div key="sleep" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                    <div className="text-center mb-6">
                      <div className="text-5xl mb-3">🌙</div>
                      <p className="text-4xl font-bold text-indigo-500">{sleepHours}h</p>
                      <p className="text-xs text-[#A89AB8] mt-1">Hours slept last night</p>
                    </div>
                    <input type="range" min={0} max={12} step={0.5} value={sleepHours}
                      onChange={e => setSleepHours(Number(e.target.value))}
                      className="w-full mb-4" style={{ accentColor: '#818CF8' }} />
                    <div className="flex justify-between text-xs text-[#A89AB8] mb-4">
                      <span>0h</span><span>6h</span><span>12h</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => setActiveSection('main')} className="py-3 rounded-2xl bg-pink-50 text-[#F06292] font-semibold text-sm">← Back</button>
                      <motion.button whileTap={{ scale: 0.97 }} onClick={saveSleep}
                        className="py-3 rounded-2xl bg-gradient-to-r from-indigo-400 to-indigo-500 text-white font-semibold text-sm">
                        Save Sleep 🌙
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuickLogModal;
