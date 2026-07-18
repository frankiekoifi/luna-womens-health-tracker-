import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Heart,
  Bell,
  Shield,
  Share2,
  Check,
  ChevronRight,
  Info,
} from "lucide-react";
import { AppLayout } from "../../components/layout/AppLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useApp } from "../../context/AppContext";
import { getPhaseInfo } from "../../utils/healthHelpers";

const Toggle: React.FC<{ value: boolean; onChange: (v: boolean) => void }> = ({
  value,
  onChange,
}) => (
  <motion.button
    onClick={() => onChange(!value)}
    className="relative w-11 h-6 rounded-full transition-colors shrink-0"
    style={{ background: value ? "#F06292" : "#E8E0F0" }}
  >
    <motion.div
      animate={{ x: value ? 21 : 2 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
    />
  </motion.button>
);

export const PartnerPage: React.FC = () => {
  const { cycleData } = useApp();
  const [partnerConnected, setPartnerConnected] = useState(false);
  const [partnerEmail, setPartnerEmail] = useState("");
  const [inviteSent, setInviteSent] = useState(false);
  const [shareSettings, setShareSettings] = useState({
    currentCycle: true,
    periodCountdown: true,
    mood: false,
    symptoms: false,
    supportSuggestions: true,
  });

  const phaseInfo = cycleData ? getPhaseInfo(cycleData.currentPhase) : null;

  const handleInvite = () => {
    if (!partnerEmail) return;
    setInviteSent(true);
    setTimeout(() => {
      setPartnerConnected(true);
      setInviteSent(false);
    }, 2000);
  };

  const supportSuggestions = cycleData
    ? {
        menstrual: [
          "She may be experiencing cramps today. Consider checking in with a warm hug 🤗",
          "Offer to bring her favorite comfort food or tea ☕",
          "A heating pad and her favorite movie could mean the world right now 🎬",
        ],
        follicular: [
          "She's likely feeling energetic! Plan something fun together 🌟",
          "This is a great time for new adventures and activities 🏃",
        ],
        ovulation: [
          "She may be feeling her best! Plan something special together 💫",
          "High energy phase — she'd love quality time with you ❤️",
        ],
        luteal: [
          "She might be experiencing PMS symptoms. Extra patience and care go a long way 💕",
          "A surprise treat or gentle massage could make her day ✨",
          "Be extra understanding — hormonal changes can affect mood 🌙",
        ],
      }[cycleData.currentPhase] || []
    : [];

  return (
    <AppLayout title="Partner Mode" showBack>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden p-6"
          style={{ background: "linear-gradient(135deg, #F06292, #CDB4DB)" }}
        >
          <div className="text-white">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-7 h-7" />
              <h2 className="text-xl font-bold">Partner Mode</h2>
            </div>
            <p className="text-white/85 text-sm leading-relaxed">
              Invite your partner to receive supportive notifications and stay
              connected — with full privacy control.
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-white/80">
              <Shield className="w-3.5 h-3.5" />
              <span>Only information you explicitly share is visible</span>
            </div>
          </div>
        </motion.div>

        {/* Privacy Notice */}
        <Card gradient>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              <Info className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <p className="font-bold text-sm text-[#2D1B35] dark:text-white mb-1">
                Your Privacy is Protected
              </p>
              <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed">
                Your partner never sees your personal health data unless you
                explicitly choose to share it. You are always in full control of
                what information is shared.
              </p>
            </div>
          </div>
        </Card>

        {/* Connect Partner */}
        {!partnerConnected ? (
          <Card>
            <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#F06292]" />
              Invite Your Partner
            </h3>
            <div className="space-y-3">
              <input
                value={partnerEmail}
                onChange={(e) => setPartnerEmail(e.target.value)}
                placeholder="Partner's email address"
                type="email"
                className="input-field"
              />
              <p className="text-xs text-[#A89AB8]">
                They'll receive an invitation email and can install Luna to stay
                connected with you.
              </p>
              <AnimatePresence mode="wait">
                {inviteSent ? (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-green-50 border border-green-200"
                  >
                    <Check className="w-4 h-4 text-green-500" />
                    <span className="font-bold text-green-600 text-sm">
                      Invitation sent!
                    </span>
                  </motion.div>
                ) : (
                  <Button
                    onClick={handleInvite}
                    fullWidth
                    disabled={!partnerEmail}
                  >
                    <Heart className="w-4 h-4" />
                    Send Invitation
                  </Button>
                )}
              </AnimatePresence>
            </div>
          </Card>
        ) : (
          <>
            {/* Partner Connected */}
            <Card>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                  P
                </div>
                <div className="flex-1">
                  <p className="font-bold text-[#2D1B35] dark:text-white">
                    Partner
                  </p>
                  <p className="text-xs text-[#A89AB8]">
                    {partnerEmail || "partner@email.com"}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-green-400" />
                    <span className="text-xs text-green-500 font-semibold">
                      Connected
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#A89AB8]" />
              </div>
            </Card>

            {/* What Partner Sees */}
            {cycleData && phaseInfo && (
              <Card>
                <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4 text-sm">
                  Partner's View Right Now
                </h3>
                <div
                  className="p-4 rounded-2xl"
                  style={{ background: `${phaseInfo.color}12` }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{phaseInfo.emoji}</span>
                    <span
                      className="font-bold text-sm"
                      style={{ color: phaseInfo.color }}
                    >
                      Cycle Day {cycleData.currentDay}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8]">
                    Next period in{" "}
                    <strong>{cycleData.daysUntilPeriod} days</strong>
                  </p>
                </div>
              </Card>
            )}

            {/* Sharing Settings */}
            <Card>
              <h3 className="font-bold text-[#2D1B35] dark:text-white mb-4">
                Sharing Settings
              </h3>
              <div className="space-y-1">
                {[
                  {
                    key: "currentCycle",
                    label: "Current Cycle Phase",
                    desc: "Phase name only, no details",
                  },
                  {
                    key: "periodCountdown",
                    label: "Period Countdown",
                    desc: "Days until next period",
                  },
                  {
                    key: "mood",
                    label: "Today's Mood",
                    desc: "General mood emoji",
                  },
                  {
                    key: "symptoms",
                    label: "Symptom Alerts",
                    desc: "When you log cramps or discomfort",
                  },
                  {
                    key: "supportSuggestions",
                    label: "Support Suggestions",
                    desc: "Helpful tips for your partner",
                  },
                ].map(({ key, label, desc }) => (
                  <div
                    key={key}
                    className="flex items-center gap-3 py-3 border-b border-pink-50 dark:border-pink-900/10 last:border-0"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-[#2D1B35] dark:text-white">
                        {label}
                      </p>
                      <p className="text-xs text-[#A89AB8]">{desc}</p>
                    </div>
                    <Toggle
                      value={shareSettings[key as keyof typeof shareSettings]}
                      onChange={(v) =>
                        setShareSettings((prev) => ({ ...prev, [key]: v }))
                      }
                    />
                  </div>
                ))}
              </div>
            </Card>

            {/* Support Suggestions */}
            {shareSettings.supportSuggestions &&
              supportSuggestions.length > 0 && (
                <Card gradient>
                  <h3 className="font-bold text-[#2D1B35] dark:text-white mb-3 flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#F06292]" />
                    Partner Notifications Preview
                  </h3>
                  <p className="text-xs text-[#A89AB8] mb-3">
                    These suggestions will be sent to your partner:
                  </p>
                  <div className="space-y-2">
                    {supportSuggestions.map((s, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 p-3 rounded-xl bg-white/60 dark:bg-black/20"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#F06292] mt-0.5 shrink-0 fill-[#F06292]" />
                        <p className="text-xs text-[#6B5B7A] dark:text-[#C9B4D8] leading-relaxed">
                          {s}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

            {/* Disconnect */}
            <Button
              onClick={() => setPartnerConnected(false)}
              variant="outline"
              fullWidth
            >
              Disconnect Partner
            </Button>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default PartnerPage;
