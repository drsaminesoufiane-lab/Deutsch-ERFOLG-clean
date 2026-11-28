'use client'
import {useCampus} from './CampusLanguage'
export default function CampusLoading(){const {t}=useCampus();return <div className="admin-loading cv46-loading" role="status" aria-live="polite"><div className="loading-spinner" aria-hidden="true"/><p>{t('Chargement…')}</p></div>}
