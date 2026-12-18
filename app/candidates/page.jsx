'use client';

import { useRef, useState } from 'react';
import { linkedin } from '@/components/site';

const STORAGE_KEY = 'machining_talent_repository_v1';

const roleOptions = [
  'CNC Programmer',
  'CNC Machinist',
  'CMM Programmer',
  'QA Engineer',
  'Production Scheduler',
  'Project Engineer',
  'Other',
];

const initialForm = {
  name: '',
  email: '',
  phone: '',
  location: '',
  role: '',
  resumeLink: '',
  linkedinUrl: '',
};

export default function CandidatesPage() {
  const resumeInput = useRef(null);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState('idle');
  const [resumeFile, setResumeFile] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  function onChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    });
  }

  async function onSubmit(event) {
    event.preventDefault();
    setStatus('idle');
    setErrorMessage('');

    try {
      if (!resumeFile && !form.resumeLink.trim()) {
        setStatus('error');
        setErrorMessage('Please upload a resume file or provide a Resume URL.');
        return;
      }

      let resumeData = '';
      let resumeFileName = '';

      if (resumeFile) {
        // Keep file size bounded to reduce localStorage overflow risk.
        if (resumeFile.size > 2 * 1024 * 1024) {
          setStatus('error');
          setErrorMessage(
            'Resume file is too large (max 2MB). Please upload a smaller file or use Resume URL.',
          );
          return;
        }
        resumeData = await fileToDataUrl(resumeFile);
        resumeFileName = resumeFile.name;
      }

      const raw = window.localStorage.getItem(STORAGE_KEY);
      const existing = raw ? JSON.parse(raw) : [];
      const safeExisting = Array.isArray(existing) ? existing : [];

      const newProfile = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        fullName: form.name.trim(),
        role: form.role,
        email: form.email.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        yearsExperience: '',
        source: 'Candidate Apply Form',
        skills: '',
        resumeLink: form.resumeLink.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
        resumeFileName,
        resumeData,
        notes: 'Submitted via public candidate apply form.',
        status: 'New',
      };

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([newProfile, ...safeExisting]));
      resumeInput.current.value = '';
      setForm(initialForm);
      setResumeFile(null);
      setStatus('success');
    } catch (error) {
      console.error('Could not save candidate profile', error);
      setStatus('error');
      setErrorMessage('Something went wrong saving your application. Please try again.');
    }
  }

  return (
    <section className="wrap split intro application">
      <div>
        <p className="key">For candidates</p>
        <h1>
          Apply for your <em>next role.</em>
        </h1>
        <p>
          Prepare your profile and attach a resume or paste a link. This form saves a draft on this device
          only. To apply, send your resume to Arun on LinkedIn.
        </p>
        <a className="inline-link" href={linkedin} target="_blank" rel="noopener noreferrer">
          Contact Arun on LinkedIn &#8599;
        </a>
      </div>
      <div>
        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              Name
            </span>
            <input name="name" value={form.name} onChange={onChange} required className="input" />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              Email
            </span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              required
              className="input"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              Telephone Number
            </span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={onChange}
              required
              className="input"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              Location
            </span>
            <input name="location" value={form.location} onChange={onChange} required className="input" />
          </label>

          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              Type of Role
            </span>
            <select name="role" value={form.role} onChange={onChange} required className="input">
              <option value="">Select a role</option>
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              Resume Upload
            </span>
            <input
              ref={resumeInput}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
              className="input file:mr-4 file:rounded-full file:border-0 file:bg-cyan-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-cyan-200 hover:file:bg-cyan-500/30"
            />
            <p className="mt-1 text-xs text-slate-400">Accepted: PDF, DOC, DOCX (max 2MB)</p>
          </label>

          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              Resume URL (optional)
            </span>
            <input
              name="resumeLink"
              value={form.resumeLink}
              onChange={onChange}
              placeholder="https://drive.google.com/..."
              className="input"
            />
          </label>

          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              LinkedIn URL (optional)
            </span>
            <input
              name="linkedinUrl"
              value={form.linkedinUrl}
              onChange={onChange}
              placeholder="https://www.linkedin.com/in/..."
              className="input"
            />
          </label>

          <div className="md:col-span-2">
            <button type="submit" className="primary">
              Save draft on this device
            </button>
          </div>
        </form>

        {status === 'success' ? (
          <p
            role="status"
            className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
          >
            Saved locally. Send your resume to Arun on LinkedIn to complete your application.
          </p>
        ) : null}

        {status === 'error' ? (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {errorMessage || 'Something went wrong saving your application. Please try again.'}
          </p>
        ) : null}
      </div>
    </section>
  );
}
