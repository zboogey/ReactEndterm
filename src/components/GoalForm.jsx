import { useState } from 'react'
import { TOLERANCE_LABEL } from '../services/portfolioMath'
import { Field } from './ui'

const empty = { title: '', targetAmount: '', horizonYears: '', riskTolerance: 'Balanced' }

function validate(v) {
  const e = {}
  if (v.title.trim().length < 3) e.title = 'Минимум 3 символа'
  else if (v.title.length > 60) e.title = 'Максимум 60 символов'
  if (!(Number(v.targetAmount) >= 100)) e.targetAmount = 'Сумма от $100'
  const h = Number(v.horizonYears)
  if (!Number.isInteger(h) || h < 1 || h > 50) e.horizonYears = 'Целое число от 1 до 50'
  return e
}

/** Create / edit form for a Goal. `initial` with an id means edit mode. */
export default function GoalForm({ initial, saving, onSubmit, onCancel }) {
  const [values, setValues] = useState(initial ? { ...empty, ...initial } : empty)
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    await onSubmit({
      ...(initial?.id && { id: initial.id }),
      title: values.title.trim(),
      targetAmount: Number(values.targetAmount),
      horizonYears: Number(values.horizonYears),
      riskTolerance: values.riskTolerance,
    })
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label="Название цели" placeholder="Квартира в Алматы" value={values.title} onChange={set('title')} error={errors.title} autoFocus />
      <div className="row-2">
        <Field label="Целевая сумма, $" type="number" min="100" value={values.targetAmount} onChange={set('targetAmount')} error={errors.targetAmount} />
        <Field label="Горизонт, лет" type="number" min="1" max="50" value={values.horizonYears} onChange={set('horizonYears')} error={errors.horizonYears} />
      </div>
      <fieldset className="field">
        <legend>Профиль риска</legend>
        <div className="segmented">
          {Object.entries(TOLERANCE_LABEL).map(([value, label]) => (
            <label key={value} className={values.riskTolerance === value ? 'checked' : ''}>
              <input type="radio" name="risk" value={value} checked={values.riskTolerance === value} onChange={set('riskTolerance')} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Отмена
        </button>
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Сохраняем…' : initial?.id ? 'Сохранить' : 'Создать цель'}
        </button>
      </div>
    </form>
  )
}
