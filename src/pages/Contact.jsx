import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Phone, Paperclip, CheckCircle2, AlertCircle, ChevronDown, RefreshCw, ShieldCheck } from 'lucide-react';
import { useApiResource } from '../hooks/useApi';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getAttributionContext } from '../utils/attribution';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import EditorialBanner from '../components/EditorialBanner';
import GlobalOfficesMap from '../components/GlobalOfficesMap';

const ENQUIRY_TYPES = [
  'Export Quotation',
  'Institutional Tender',
  'Distributor Launch / Opening Order',
  'Registration Dossier / CoPP Request',
  'General Product Enquiry',
];

function createStaticChallenge() {
  const isAdd = Math.random() < 0.6;
  const a = isAdd ? Math.floor(Math.random() * 14) + 4 : Math.floor(Math.random() * 12) + 11;
  const b = isAdd ? Math.floor(Math.random() * 11) + 2 : Math.floor(Math.random() * 8) + 2;
  const expected = isAdd ? a + b : a - b;
  const expr = isAdd ? `${a} + ${b} = ?` : `${a} - ${b} = ?`;
  const promptLabel = isAdd ? `What is ${a} plus ${b}?` : `What is ${a} minus ${b}?`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="210" height="48" viewBox="0 0 210 48" role="img" aria-label="Security math challenge"><rect width="210" height="48" rx="4" fill="#F4F7FB" stroke="#E1E7EF" stroke-width="1"/><path d="M10 15 Q 105 34, 200 18" fill="none" stroke="#004C97" stroke-opacity="0.22" stroke-width="1.5"/><text x="24" y="32" fill="#071D49" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700">${expr}</text></svg>`;
  return {
    token: 'static',
    expected: String(expected),
    svgDataUri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    promptLabel,
  };
}

export default function Contact({ bootstrap }) {
  const [searchParams] = useSearchParams();
  const { data: page, loading: pageLoading, error: pageError, reload: reloadPage } = useApiResource('/api/public/pages/contact');
  const { data: faqs, loading: faqsLoading } = useApiResource('/api/public/faqs');
  const { data: countries, loading: countriesLoading } = useApiResource('/api/public/countries');

  useDocumentMeta({
    title: page?.metaTitle,
    description: page?.metaDescription,
    canonical: page?.canonicalUrl,
  });

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    workEmail: '',
    destinationCountry: searchParams.get('country') || '',
    enquiryType: 'Export Quotation',
    message: searchParams.get('product')
      ? `Requesting export quotation and pack availability for: ${searchParams.get('product')}`
      : '',
  });
  const [attachment, setAttachment] = useState(null);
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [captchaChallenge, setCaptchaChallenge] = useState(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileContainerRef = useRef(null);
  const turnstileWidgetIdRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const isStaticPreview = import.meta.env.VITE_STATIC_MODE === 'true';
  const turnstileSiteKey =
    bootstrap?.security?.turnstileSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
  const useTurnstile = Boolean(
    turnstileSiteKey && (isStaticPreview || bootstrap?.security?.captchaMode === 'turnstile')
  );

  const loadCaptcha = useCallback(async () => {
    setCaptchaAnswer('');
    if (useTurnstile) {
      setTurnstileToken('');
      if (window.turnstile && turnstileWidgetIdRef.current !== null) {
        try {
          window.turnstile.reset(turnstileWidgetIdRef.current);
        } catch {
          // ignore reset race
        }
      }
      return;
    }

    if (isStaticPreview) {
      setCaptchaChallenge(createStaticChallenge());
      return;
    }

    setCaptchaLoading(true);
    try {
      const res = await fetch('/api/public/captcha', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setCaptchaChallenge(json.data);
      }
    } catch {
      // ignore transient error; user can click Refresh
    } finally {
      setCaptchaLoading(false);
    }
  }, [isStaticPreview, useTurnstile]);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  useEffect(() => {
    if (!useTurnstile || !turnstileSiteKey) return undefined;

    const renderWidget = () => {
      if (!window.turnstile || !turnstileContainerRef.current) return;
      if (turnstileWidgetIdRef.current !== null) return;
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'light',
        callback: (token) => {
          setTurnstileToken(token);
          setFieldErrors((prev) => ({ ...prev, captcha: undefined }));
        },
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      renderWidget();
      return undefined;
    }

    let script = document.querySelector('script[data-cf-turnstile]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.setAttribute('data-cf-turnstile', 'true');
      script.addEventListener('load', renderWidget);
      document.head.appendChild(script);
    } else {
      script.addEventListener('load', renderWidget);
    }

    return () => {
      script.removeEventListener('load', renderWidget);
    };
  }, [useTurnstile, turnstileSiteKey, pageLoading, faqsLoading, countriesLoading]);

  useEffect(() => {
    const countryParam = searchParams.get('country');
    const productParam = searchParams.get('product');
    if (countryParam || productParam) {
      setFormData((prev) => ({
        ...prev,
        destinationCountry: countryParam || prev.destinationCountry,
        message: productParam
          ? `Requesting export quotation and pack availability for: ${productParam}`
          : prev.message,
      }));
    }
  }, [searchParams]);

  if (pageLoading || faqsLoading || countriesLoading) {
    return <LoadingState label="Loading export enquiry desk..." />;
  }

  if (pageError || !page) {
    return <ErrorState message={pageError || 'Contact page content is unavailable.'} onRetry={reloadPage} />;
  }

  const getSection = (key) => page.sections?.find((s) => s.sectionKey === key) || null;
  const formSec = getSection('enquiry_form_intro');
  const faqSec = getSection('faq_heading');
  const contactEmail = bootstrap?.settings?.contact_email || 'info@zeovushealth.com';
  const contactPhone = bootstrap?.settings?.contact_phone || '+91 9721062811';

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Enter your full name.';
    if (!formData.company.trim()) errs.company = 'Enter your company or institution name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail.trim())) {
      errs.workEmail = 'Enter a valid work email address.';
    }
    if (!formData.destinationCountry.trim()) {
      errs.destinationCountry = 'Specify the destination country for supply.';
    }
    if (formData.message.trim().length < 5) {
      errs.message = 'Provide brief details of the products, strength, or tender schedule.';
    }
    if (companyWebsite.trim()) {
      errs.captcha = 'Automated submission rejected.';
    } else if (useTurnstile) {
      if (!turnstileToken) {
        errs.captcha = 'Complete the human verification check before submitting.';
      }
    } else if (!captchaAnswer.trim()) {
      errs.captcha = 'Solve the verification challenge before submitting.';
    } else if (isStaticPreview && captchaAnswer.trim() !== captchaChallenge?.expected) {
      errs.captcha = 'Incorrect verification answer. Please try again.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!validate()) return;

    if (isStaticPreview) {
      const subject = encodeURIComponent(
        `[${formData.enquiryType}] ${formData.destinationCountry} — ${formData.company}`
      );
      const body = encodeURIComponent(
        `Name: ${formData.name}\nCompany: ${formData.company}\nWork Email: ${formData.workEmail}\nDestination Country: ${formData.destinationCountry}\nEnquiry Type: ${formData.enquiryType}\n\n${formData.message}`
      );
      loadCaptcha();
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
      setSubmitError(
        `Static GitHub Pages preview mode cannot store database submissions or file attachments directly. CAPTCHA passed — your email client has been opened to send this enquiry to ${contactEmail}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const attribution = getAttributionContext();
      const payload = new FormData();
      payload.append('name', formData.name.trim());
      payload.append('company', formData.company.trim());
      payload.append('workEmail', formData.workEmail.trim());
      payload.append('destinationCountry', formData.destinationCountry.trim());
      payload.append('enquiryType', formData.enquiryType);
      payload.append('message', formData.message.trim());
      payload.append('landingPage', attribution.landingPage);
      payload.append('sourcePage', attribution.sourcePage);
      payload.append('companyWebsite', companyWebsite);
      if (useTurnstile) {
        payload.append('turnstileToken', turnstileToken);
      } else {
        payload.append('captchaToken', captchaChallenge?.token || '');
        payload.append('captchaAnswer', captchaAnswer.trim());
      }
      if (attachment) {
        payload.append('attachment', attachment);
      }

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        body: payload,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        await loadCaptcha();
        throw new Error(json.message || 'Unable to submit enquiry.');
      }

      setSubmitSuccess(json.message || 'Thank you. Your enquiry has reached the Zeovus Health export team.');
      setFormData({
        name: '',
        company: '',
        workEmail: '',
        destinationCountry: '',
        enquiryType: 'Export Quotation',
        message: '',
      });
      setAttachment(null);
      setFieldErrors({});
      await loadCaptcha();
    } catch (err) {
      setSubmitError(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <EditorialBanner
        isHero
        eyebrow="Contact Us"
        title={page.h1}
        body={page.lead}
        imageUrl={formSec?.imageUrl || '/assets/editorial/distributor-partnership.jpg'}
        imageAlt="Zeovus Health international pharmaceutical export desk"
      />

      {/* Enquiry Form + Direct Contact Section */}
      <section id="enquiry-form" className="py-16 sm:py-20 bg-white border-b border-zeovus-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Direct Info Column */}
            <div className="lg:col-span-4 space-y-6">
              <div>
                <h2 className="text-3xl font-bold tracking-[-0.025em] text-zeovus-navy mb-3">
                  {formSec?.heading || 'Send an export enquiry'}
                </h2>
                {formSec?.body && (
                  <p className="text-base text-zeovus-slate leading-relaxed">
                    {formSec.body}
                  </p>
                )}
              </div>

              <div className="border border-zeovus-border bg-zeovus-stone p-6 space-y-4">
                <div className="space-y-2">
                  <p className="font-ui text-xs font-bold uppercase tracking-widest text-zeovus-muted">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2.5 text-base font-ui font-bold text-zeovus-blue hover:underline break-all"
                  >
                    <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{contactEmail}</span>
                  </a>
                </div>

                <div className="pt-4 border-t border-zeovus-border space-y-2">
                  <p className="font-ui text-xs font-bold uppercase tracking-widest text-zeovus-muted">
                    Direct Phone (India HQ)
                  </p>
                  <a
                    href={`tel:${contactPhone.replace(/[^+\d]/g, '')}`}
                    className="inline-flex items-center gap-2.5 text-base font-ui font-bold text-zeovus-blue hover:underline"
                  >
                    <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{contactPhone}</span>
                  </a>
                </div>

                <p className="pt-1 text-xs text-zeovus-slate leading-relaxed">
                  For tender schedules, product lists, and commercial pack quotations across all export markets.
                </p>
              </div>
            </div>

            {/* Accessible Export Form */}
            <div className="lg:col-span-8">
              <div className="border border-zeovus-border bg-zeovus-stone p-6 sm:p-8">
                {submitSuccess && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mb-6 p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-sm font-medium">{submitSuccess}</p>
                  </div>
                )}

                {submitError && (
                  <div
                    role="alert"
                    className="mb-6 p-4 bg-red-50 border border-red-300 text-red-900 flex items-start gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-sm font-medium">{submitError}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="enquiry-name" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
                        Name <span aria-hidden="true" className="text-red-700">*</span>
                      </label>
                      <input
                        id="enquiry-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? 'err-name' : undefined}
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white border border-zeovus-border text-zeovus-ink"
                      />
                      {fieldErrors.name && (
                        <p id="err-name" className="mt-1 text-xs font-medium text-red-700">{fieldErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enquiry-company" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
                        Company <span aria-hidden="true" className="text-red-700">*</span>
                      </label>
                      <input
                        id="enquiry-company"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        required
                        aria-invalid={Boolean(fieldErrors.company)}
                        aria-describedby={fieldErrors.company ? 'err-company' : undefined}
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white border border-zeovus-border text-zeovus-ink"
                      />
                      {fieldErrors.company && (
                        <p id="err-company" className="mt-1 text-xs font-medium text-red-700">{fieldErrors.company}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="enquiry-email" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
                        Work email <span aria-hidden="true" className="text-red-700">*</span>
                      </label>
                      <input
                        id="enquiry-email"
                        name="workEmail"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        spellCheck={false}
                        required
                        aria-invalid={Boolean(fieldErrors.workEmail)}
                        aria-describedby={fieldErrors.workEmail ? 'err-email' : undefined}
                        value={formData.workEmail}
                        onChange={(e) => setFormData({ ...formData, workEmail: e.target.value })}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white border border-zeovus-border text-zeovus-ink"
                      />
                      {fieldErrors.workEmail && (
                        <p id="err-email" className="mt-1 text-xs font-medium text-red-700">{fieldErrors.workEmail}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enquiry-destination" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
                        Destination country <span aria-hidden="true" className="text-red-700">*</span>
                      </label>
                      <input
                        id="enquiry-destination"
                        name="destinationCountry"
                        type="text"
                        list="destination-country-list"
                        required
                        aria-invalid={Boolean(fieldErrors.destinationCountry)}
                        aria-describedby={fieldErrors.destinationCountry ? 'err-dest dest-hint' : 'dest-hint'}
                        value={formData.destinationCountry}
                        onChange={(e) => setFormData({ ...formData, destinationCountry: e.target.value })}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white border border-zeovus-border text-zeovus-ink"
                      />
                      <span id="dest-hint" className="block mt-1 text-xs text-zeovus-muted">
                        Target country of sale or import.
                      </span>
                      <datalist id="destination-country-list">
                        {(countries || []).map((c) => (
                          <option key={c.id} value={c.name} />
                        ))}
                      </datalist>
                      {fieldErrors.destinationCountry && (
                        <p id="err-dest" className="mt-1 text-xs font-medium text-red-700">{fieldErrors.destinationCountry}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-type" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
                      Enquiry type
                    </label>
                    <select
                      id="enquiry-type"
                      name="enquiryType"
                      value={formData.enquiryType}
                      onChange={(e) => setFormData({ ...formData, enquiryType: e.target.value })}
                      className="w-full px-3.5 py-2.5 min-h-[46px] bg-white border border-zeovus-border text-zeovus-ink"
                    >
                      {ENQUIRY_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enquiry-message" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
                      Message <span aria-hidden="true" className="text-red-700">*</span>
                    </label>
                    <textarea
                      id="enquiry-message"
                      name="message"
                      rows={5}
                      required
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={fieldErrors.message ? 'err-message msg-hint' : 'msg-hint'}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-zeovus-border text-zeovus-ink"
                    />
                    <span id="msg-hint" className="block mt-1 text-xs text-zeovus-muted">
                      Include generic name, strength, dosage form, pack size, quantity, and tender deadlines if applicable.
                    </span>
                    {fieldErrors.message && (
                      <p id="err-message" className="mt-1 text-xs font-medium text-red-700">{fieldErrors.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="enquiry-attachment" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
                      Optional attachment
                    </label>
                    <div className="bg-white border border-dashed border-zeovus-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-sm text-zeovus-slate">
                        <Paperclip className="w-4 h-4 text-zeovus-blue shrink-0" aria-hidden="true" />
                        <span>{attachment ? attachment.name : (formSec?.subheading || 'Optional attachment. Add a product list or tender schedule.')}</span>
                      </div>
                      <input
                        id="enquiry-attachment"
                        name="attachment"
                        type="file"
                        accept=".pdf,.xls,.xlsx,.csv,.doc,.docx,.png,.jpg,.jpeg"
                        onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                        className="text-xs text-zeovus-slate file:mr-3 file:py-2 file:px-3 file:border file:border-zeovus-border file:bg-zeovus-stone file:text-xs file:font-ui file:font-semibold file:text-zeovus-ink hover:file:bg-zeovus-blue-light"
                      />
                    </div>
                  </div>

                  {/* Honeypot anti-spam trap (hidden from visual users and screen readers) */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="enquiry-company-website">Leave this field empty</label>
                    <input
                      id="enquiry-company-website"
                      name="companyWebsite"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                    />
                  </div>

                  {/* Human verification CAPTCHA gate */}
                  <div className="bg-white border border-zeovus-border p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor={useTurnstile ? undefined : 'enquiry-captcha'}
                        className="flex items-center gap-2 font-ui text-sm font-semibold text-zeovus-ink"
                      >
                        <ShieldCheck className="w-4 h-4 text-zeovus-blue shrink-0" aria-hidden="true" />
                        <span>
                          Spam Verification <span aria-hidden="true" className="text-red-700">*</span>
                        </span>
                      </label>
                      {!useTurnstile && (
                        <button
                          type="button"
                          onClick={loadCaptcha}
                          disabled={captchaLoading}
                          className="inline-flex items-center gap-1.5 text-xs font-ui font-semibold text-zeovus-blue hover:underline disabled:opacity-60"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${captchaLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                          <span>New challenge</span>
                        </button>
                      )}
                    </div>

                    {useTurnstile ? (
                      <div ref={turnstileContainerRef} className="min-h-[65px]" />
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        {captchaChallenge?.svgDataUri && (
                          <img
                            src={captchaChallenge.svgDataUri}
                            alt={captchaChallenge.promptLabel || 'Security math challenge'}
                            width="210"
                            height="48"
                            className="h-12 w-[210px] shrink-0 border border-zeovus-border bg-zeovus-surface"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <input
                            id="enquiry-captcha"
                            name="captchaAnswer"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            required
                            placeholder="Enter result (e.g. 15)"
                            aria-invalid={Boolean(fieldErrors.captcha)}
                            aria-describedby={fieldErrors.captcha ? 'err-captcha captcha-hint' : 'captcha-hint'}
                            value={captchaAnswer}
                            onChange={(e) => setCaptchaAnswer(e.target.value)}
                            className="w-full sm:max-w-[200px] px-3.5 py-2.5 min-h-[46px] bg-white border border-zeovus-border text-zeovus-ink"
                          />
                          <span id="captcha-hint" className="block mt-1 text-xs text-zeovus-muted">
                            {captchaChallenge?.promptLabel || 'Solve the calculation shown to submit.'}
                          </span>
                        </div>
                      </div>
                    )}

                    {fieldErrors.captcha && (
                      <p id="err-captcha" className="text-xs font-medium text-red-700">{fieldErrors.captcha}</p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-7 py-3.5 min-h-[48px] bg-zeovus-blue hover:bg-zeovus-blue-dark disabled:opacity-60 text-white font-ui text-sm font-bold tracking-tight transition-colors"
                    >
                      {submitting ? 'Sending enquiry...' : (formSec?.ctaText || 'Send enquiry')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Global Offices Map (India | USA | Qatar) */}
      <GlobalOfficesMap />

      {/* Frequently Asked Questions */}
      <section id="faq-section" className="py-16 sm:py-20 bg-zeovus-stone">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-zeovus-navy">
              {faqSec?.heading || 'Frequently asked questions'}
            </h2>
            {faqSec?.body && <p className="text-base text-zeovus-slate">{faqSec.body}</p>}
          </div>

          <div className="border border-zeovus-border divide-y divide-zeovus-border bg-white">
            {(faqs || []).map((item) => (
              <details key={item.id} name="export-faq" className="group">
                <summary className="list-none cursor-pointer px-6 py-5 flex items-center justify-between gap-4 font-ui text-base font-bold text-zeovus-ink hover:bg-zeovus-stone">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="w-5 h-5 text-zeovus-blue shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="px-6 pb-5 pt-1 text-base text-zeovus-slate leading-relaxed border-t border-zeovus-border/60">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
