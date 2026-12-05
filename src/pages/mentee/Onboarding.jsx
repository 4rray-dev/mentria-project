import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.svg'
import { Button, Card, Skeleton } from '../../components/ui'
import { loadMentors } from '../../features/mentors/loadMentors.js'
import GoalStep from '../../features/onboarding/GoalStep.jsx'
import InterestsStep from '../../features/onboarding/InterestsStep.jsx'
import StepIndicator from '../../features/onboarding/StepIndicator.jsx'
import SuggestedMentors from '../../features/onboarding/SuggestedMentors.jsx'
import WelcomeStep from '../../features/onboarding/WelcomeStep.jsx'
import {
  STEPS,
  interestOptions,
  needsOnboarding,
  saveOnboarding,
  suggestMentors,
  validateInterests,
} from '../../features/onboarding/onboarding.js'
import { useAuth } from '../../hooks/useAuth.js'
import { toast } from '../../hooks/useToast.js'
import { getMenteeDetails } from '../../services/menteeDetails.js'

const INTERESTS_STEP = 1
const LAST_STEP = STEPS.length - 1
const EMPTY_VALUES = { interests: [], level: '', careerGoal: '' }

/* ---------- Veri ---------- */

// Mentee'nin profil kaydı (varsa akış daha önce tamamlanmış/atlanmıştır) ve akademideki mentorlar
async function loadOnboarding(academyId, menteeId) {
  const [details, mentors] = await Promise.all([
    getMenteeDetails(academyId, { profile_id: menteeId }),
    loadMentors(academyId),
  ])
  return { completed: !needsOnboarding(details[0]), mentors }
}

/* ---------- Parçalar ---------- */

function OnboardingShell({ action, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 md:px-8">
          <span className="flex items-center gap-2 text-h3 font-extrabold">
            <img src={logo} alt="" width="32" height="32" />
            MENTRIA
          </span>
          {action}
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 md:px-8 md:py-12">
        {children}
      </main>
    </div>
  )
}

function OnboardingSkeleton() {
  return (
    <Card className="space-y-6" aria-busy="true">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="size-20 rounded-full" />
      <Skeleton className="h-9 w-3/4" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-2/3" />
    </Card>
  )
}

/* ---------- Sayfa ---------- */

export default function Onboarding() {
  const { academyId, currentUser } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null) // { completed, mentors }
  const [step, setStep] = useState(0)
  const [values, setValues] = useState(EMPTY_VALUES)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(null) // 'finish' | 'skip'
  const [suggestions, setSuggestions] = useState(null) // akış bitince önerilen mentorlar
  const stepRef = useRef(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    let ignore = false
    loadOnboarding(academyId, currentUser.id)
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch(() => {
        if (!ignore) toast.error('Sayfa yüklenemedi. Lütfen sayfayı yenile.')
      })
    return () => {
      ignore = true
    }
  }, [academyId, currentUser.id])

  // Adım değişince odak yeni adımın başına gelir (ekran okuyucu ve klavye için)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    stepRef.current?.focus()
  }, [step, suggestions])

  // Akış daha önce tamamlanmış ya da atlanmışsa bir daha gösterilmez
  if (data?.completed) return <Navigate to="/mentee" replace />

  const changeValues = (changes) => {
    // Değişen alanın hatası temizlenir
    const cleared = Object.fromEntries(Object.keys(changes).map((key) => [key, undefined]))
    setValues((prev) => ({ ...prev, ...changes }))
    setErrors((prev) => ({ ...prev, ...cleared }))
  }

  const save = async (mode) => {
    setSaving(mode)
    try {
      await saveOnboarding(academyId, currentUser.id, values)
      return true
    } catch {
      toast.error('Seçimlerin kaydedilemedi. Lütfen tekrar dene.')
      return false
    } finally {
      setSaving(null)
    }
  }

  const skip = async () => {
    if (!(await save('skip'))) return
    toast.info('İstediğin zaman profilinden ilgi alanlarını ve hedefini güncelleyebilirsin.')
    navigate('/mentee', { replace: true })
  }

  const finish = async () => {
    if (!(await save('finish'))) return
    toast.success('Seçimlerin profiline kaydedildi.')
    setSuggestions(suggestMentors(data.mentors, values.interests))
  }

  const goNext = () => {
    if (step === INTERESTS_STEP) {
      const nextErrors = validateInterests(values)
      setErrors(nextErrors)
      if (nextErrors.interests || nextErrors.level) return
    }
    if (step === LAST_STEP) finish()
    else setStep(step + 1)
  }

  const skipButton = !suggestions && (
    <Button
      variant="ghost"
      size="sm"
      loading={saving === 'skip'}
      disabled={!data || Boolean(saving)}
      onClick={skip}
    >
      Daha sonra
    </Button>
  )

  return (
    <OnboardingShell action={skipButton}>
      {!data ? (
        <OnboardingSkeleton />
      ) : suggestions ? (
        <div ref={stepRef} tabIndex={-1} className="outline-none">
          <SuggestedMentors mentors={suggestions} />
        </div>
      ) : (
        <Card className="space-y-8">
          <StepIndicator steps={STEPS} current={step} />

          <div ref={stepRef} tabIndex={-1} className="outline-none">
            {step === 0 && <WelcomeStep firstName={currentUser.first_name} />}
            {step === INTERESTS_STEP && (
              <InterestsStep
                options={interestOptions(data.mentors)}
                values={values}
                errors={errors}
                onChange={changeValues}
              />
            )}
            {step === LAST_STEP && (
              <GoalStep
                value={values.careerGoal}
                onChange={(careerGoal) => changeValues({ careerGoal })}
              />
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
            {step > 0 && (
              <Button
                variant="ghost"
                className="w-full sm:w-auto"
                disabled={Boolean(saving)}
                onClick={() => setStep(step - 1)}
              >
                <ArrowLeft size={18} aria-hidden="true" />
                Geri
              </Button>
            )}
            <Button
              className="w-full sm:ml-auto sm:w-auto"
              loading={saving === 'finish'}
              disabled={saving === 'skip'}
              onClick={goNext}
            >
              {step === LAST_STEP ? 'Tamamla' : 'İleri'}
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
          </div>
        </Card>
      )}
    </OnboardingShell>
  )
}
