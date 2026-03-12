import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { Leaf, ChevronRight, ChevronLeft, Check, Sparkles } from 'lucide-react';

export default function Onboarding() {
  const navigate = useNavigate();
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/onboarding/wizard')
      .then((data) => setSteps(data.steps))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;

  const setAnswer = (stepId, value, unit) => {
    setAnswers({ ...answers, [stepId]: { stepId, value, unit } });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const answerList = Object.values(answers).filter((a) => a.value);
      const data = await api.post('/onboarding/wizard', { answers: answerList });
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;

  // Result screen
  if (result) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="w-16 h-16 bg-verde-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-8 h-8 text-verde-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Your footprint is mapped!</h2>
        <p className="text-gray-600 mb-6">
          We created <strong>{result.entriesCreated} emission entries</strong> from your answers,
          totalling <strong>{result.totalCo2eTonnes.toFixed(1)} tCO2e</strong> estimated for this year.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          These are estimates based on your inputs. You can refine them with actual data from bills and invoices.
        </p>
        <div className="flex flex-col gap-3">
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            View Your Dashboard
          </button>
          <button onClick={() => navigate('/score')} className="btn-secondary">
            See Your Verde Score
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-8">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-verde-600" />
            <span className="font-semibold text-verde-800">Carbon Footprint Wizard</span>
          </div>
          <span className="text-sm text-gray-500">{currentStep + 1} of {steps.length}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-verde-500 h-2 rounded-full transition-all"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      {step && (
        <div className="card p-6 mb-6">
          <div className="mb-1">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              step.scope === 1 ? 'bg-amber-100 text-amber-700' :
              step.scope === 2 ? 'bg-blue-100 text-blue-700' :
              'bg-purple-100 text-purple-700'
            }`}>
              Scope {step.scope}
            </span>
          </div>
          <h2 className="text-xl font-semibold mt-3 mb-2">{step.question}</h2>
          <p className="text-sm text-gray-500 mb-6">{step.helpText}</p>

          {/* Input based on type */}
          {step.inputType === 'number' && (
            <div className="space-y-3">
              <div>
                <label className="label">{step.inputLabel}</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="input flex-1"
                    value={answers[step.id]?.value || ''}
                    onChange={(e) => setAnswer(step.id, e.target.value, answers[step.id]?.unit || step.units[0]?.value)}
                    placeholder="Enter amount..."
                  />
                  {step.units && step.units.length > 1 && (
                    <select
                      className="input w-auto"
                      value={answers[step.id]?.unit || step.units[0]?.value}
                      onChange={(e) => setAnswer(step.id, answers[step.id]?.value, e.target.value)}
                    >
                      {step.units.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                    </select>
                  )}
                </div>
              </div>
            </div>
          )}

          {step.inputType === 'select' && (
            <div className="space-y-2">
              {step.options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setAnswer(step.id, opt.value)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    answers[step.id]?.value === opt.value
                      ? 'border-verde-500 bg-verde-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      answers[step.id]?.value === opt.value ? 'border-verde-500' : 'border-gray-300'
                    }`}>
                      {answers[step.id]?.value === opt.value && <div className="w-2.5 h-2.5 bg-verde-500 rounded-full" />}
                    </div>
                    <span className="text-sm font-medium">{opt.label}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step.inputType === 'conditional' && (
            <div className="space-y-3">
              <div className="flex gap-3">
                <button
                  onClick={() => setAnswer(step.id, answers[step.id]?.value || '0', 'yes')}
                  className={`flex-1 p-3 rounded-lg border text-sm font-medium transition-colors ${
                    answers[step.id]?.unit === 'yes' ? 'border-verde-500 bg-verde-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  Yes
                </button>
                <button
                  onClick={() => setAnswer(step.id, '0', 'no')}
                  className={`flex-1 p-3 rounded-lg border text-sm font-medium transition-colors ${
                    answers[step.id]?.unit === 'no' ? 'border-verde-500 bg-verde-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  No
                </button>
              </div>
              {answers[step.id]?.unit === 'yes' && step.yesFlow && (
                <div>
                  <label className="label">{step.yesFlow.inputLabel}</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="input flex-1"
                      value={answers[step.id]?.value || ''}
                      onChange={(e) => setAnswer(step.id, e.target.value, step.yesFlow.units?.[0]?.value || 'yes')}
                      placeholder="Enter amount..."
                    />
                    {step.yesFlow.units && step.yesFlow.units.length > 1 && (
                      <select className="input w-auto">
                        {step.yesFlow.units.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                      </select>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {!step.required && (
            <button
              onClick={() => { setAnswer(step.id, '0'); }}
              className="text-sm text-gray-500 hover:text-gray-700 mt-3"
            >
              Skip this question
            </button>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
          disabled={currentStep === 0}
          className="btn-secondary flex items-center gap-1 disabled:opacity-50"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        {isLast ? (
          <button onClick={handleSubmit} className="btn-primary flex items-center gap-2" disabled={submitting}>
            {submitting ? 'Calculating...' : <><Check className="w-4 h-4" /> Calculate My Footprint</>}
          </button>
        ) : (
          <button
            onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))}
            className="btn-primary flex items-center gap-1"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
