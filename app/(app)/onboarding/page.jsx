'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { Leaf, ArrowRight, ArrowLeft, Check } from 'lucide-react';

export default function Onboarding() {
  const router = useRouter();
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get('/onboarding/wizard').then((data) => setSteps(data.steps)).catch(console.error);
  }, []);

  if (steps.length === 0) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;

  const step = steps[currentStep];

  const setAnswer = (value, unit) => {
    setAnswers({ ...answers, [step.id]: { stepId: step.id, value, unit } });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const data = await api.post('/onboarding/wizard', { answers: Object.values(answers) });
      setResult(data);
    } catch (err) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  if (result) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <div className="w-16 h-16 bg-verde-100 rounded-full flex items-center justify-center mx-auto mb-6"><Check className="w-8 h-8 text-verde-600" /></div>
        <h1 className="text-2xl font-bold mb-2">You&apos;re all set!</h1>
        <p className="text-gray-600 mb-4">We created {result.entriesCreated} emission entries based on your answers.</p>
        <p className="text-lg font-semibold text-verde-600 mb-6">{result.totalCo2eTonnes?.toFixed(1)} tCO2e estimated annual footprint</p>
        <button onClick={() => router.push('/dashboard')} className="btn-primary">Go to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-4"><Leaf className="w-6 h-6 text-verde-600" /><span className="font-bold text-verde-800 text-xl">Verde</span></div>
        <h1 className="text-2xl font-bold">Let&apos;s estimate your carbon footprint</h1>
        <p className="text-gray-600 text-sm">Answer a few simple questions. You can refine the data later.</p>
      </div>

      <div className="flex gap-1 mb-8">
        {steps.map((_, i) => <div key={i} className={`flex-1 h-1.5 rounded-full ${i <= currentStep ? 'bg-verde-600' : 'bg-gray-200'}`} />)}
      </div>

      <div className="card p-8">
        <div className="mb-2 text-xs text-gray-400">Step {currentStep + 1} of {steps.length} | Scope {step.scope}</div>
        <h2 className="text-lg font-semibold mb-2">{step.question}</h2>
        <p className="text-sm text-gray-500 mb-6">{step.helpText}</p>

        {step.inputType === 'number' && (
          <div className="space-y-3">
            <input type="number" className="input text-lg" placeholder={step.inputLabel} value={answers[step.id]?.value || ''} onChange={(e) => setAnswer(e.target.value, answers[step.id]?.unit || step.units?.[0]?.value)} />
            {step.units && (
              <div className="flex gap-2">
                {step.units.map((u) => (
                  <button key={u.value} onClick={() => setAnswer(answers[step.id]?.value || '', u.value)} className={`px-3 py-1.5 rounded-lg text-sm border ${answers[step.id]?.unit === u.value ? 'border-verde-600 bg-verde-50 text-verde-700' : 'border-gray-200'}`}>{u.label}</button>
                ))}
              </div>
            )}
          </div>
        )}

        {step.inputType === 'select' && (
          <div className="space-y-2">
            {step.options.map((opt) => (
              <button key={opt.value} onClick={() => setAnswer(opt.value)} className={`w-full text-left px-4 py-3 rounded-lg border text-sm ${answers[step.id]?.value === opt.value ? 'border-verde-600 bg-verde-50' : 'border-gray-200 hover:border-gray-300'}`}>{opt.label}</button>
            ))}
          </div>
        )}

        {step.inputType === 'conditional' && (
          <div className="space-y-3">
            <div className="flex gap-3">
              <button onClick={() => setAnswer('no')} className={`px-6 py-2 rounded-lg border text-sm ${answers[step.id]?.value === 'no' ? 'border-verde-600 bg-verde-50' : 'border-gray-200'}`}>No</button>
              <button onClick={() => setAnswer('', step.yesFlow?.units?.[0]?.value)} className={`px-6 py-2 rounded-lg border text-sm ${answers[step.id]?.value !== 'no' && answers[step.id]?.value ? 'border-verde-600 bg-verde-50' : 'border-gray-200'}`}>Yes</button>
            </div>
            {answers[step.id]?.value !== 'no' && answers[step.id]?.value !== undefined && step.yesFlow && (
              <div className="space-y-3 mt-4">
                <input type="number" className="input" placeholder={step.yesFlow.inputLabel} value={answers[step.id]?.value || ''} onChange={(e) => setAnswer(e.target.value, answers[step.id]?.unit)} />
                {step.yesFlow.units && (
                  <div className="flex gap-2">
                    {step.yesFlow.units.map((u) => (
                      <button key={u.value} onClick={() => setAnswer(answers[step.id]?.value || '', u.value)} className={`px-3 py-1.5 rounded-lg text-sm border ${answers[step.id]?.unit === u.value ? 'border-verde-600 bg-verde-50 text-verde-700' : 'border-gray-200'}`}>{u.label}</button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between mt-8">
          <button onClick={() => setCurrentStep((s) => Math.max(0, s - 1))} disabled={currentStep === 0} className="btn-secondary flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> Back</button>
          {currentStep === steps.length - 1 ? (
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex items-center gap-2">{submitting ? 'Calculating...' : 'Calculate Footprint'} <Check className="w-4 h-4" /></button>
          ) : (
            <button onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))} className="btn-primary flex items-center gap-2">Next <ArrowRight className="w-4 h-4" /></button>
          )}
        </div>
      </div>
    </div>
  );
}
