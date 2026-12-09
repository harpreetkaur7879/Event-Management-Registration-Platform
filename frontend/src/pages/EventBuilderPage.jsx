import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ImageUpload from '../components/ImageUpload';
import LandingPageRenderer from '../components/LandingPageRenderer';
import api from '../api/client';
import toast from 'react-hot-toast';
import {
  Save,
  Eye,
  LayoutTemplate,
  ClipboardList,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  GripVertical,
  Globe,
  Loader2,
  Settings,
  ExternalLink,
} from 'lucide-react';

const SECTION_TYPES = [
  { type: 'about', title: 'About the Event' },
  { type: 'schedule', title: 'Event Schedule' },
  { type: 'speakers', title: 'Speakers & Guests' },
  { type: 'sponsors', title: 'Sponsors & Partners' },
  { type: 'venue', title: 'Venue & Logistics' },
  { type: 'faqs', title: 'Frequently Asked Questions' },
  { type: 'contact', title: 'Contact Information' },
];

const FIELD_TYPES = [
  { value: 'short_text', label: 'Short Text' },
  { value: 'long_text', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone Number' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio Choice' },
  { value: 'checkbox', label: 'Checkbox Group' },
  { value: 'date', label: 'Date' },
  { value: 'file', label: 'File Upload' },
];

export default function EventBuilderPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('landing');
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [newHighlight, setNewHighlight] = useState('');

  useEffect(() => {
    api
      .get(`/events/${id}`)
      .then((res) => {
        setEvent(res.data.event);
        if (res.data.event.landingPage?.sections?.length) {
          setSelectedSectionId(res.data.event.landingPage.sections[0].id);
        }
      })
      .catch(() => toast.error('Failed to load event'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/events/${id}`, {
        landingPage: event.landingPage,
        formFields: event.formFields,
        bannerImage: event.bannerImage,
        galleryImages: event.galleryImages || [],
      });
      setEvent(res.data.event);
      toast.success('Changes saved!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async () => {
    const nextStatus = event.status === 'published' ? 'draft' : 'published';
    try {
      await api.put(`/events/${id}`, {
        landingPage: event.landingPage,
        formFields: event.formFields,
        bannerImage: event.bannerImage,
        galleryImages: event.galleryImages || [],
      });
      const res = await api.patch(`/events/${id}/status`, { status: nextStatus });
      setEvent(res.data.event);
      toast.success(nextStatus === 'published' ? 'Event is now live!' : 'Event moved to draft');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const updateLP = (patch) => {
    setEvent((prev) => ({
      ...prev,
      landingPage: { ...prev.landingPage, ...patch },
    }));
  };

  const updateTheme = (patch) => {
    updateLP({ theme: { ...event.landingPage.theme, ...patch } });
  };

  const sections = [...(event?.landingPage?.sections || [])].sort((a, b) => a.order - b.order);

  const reorderSections = (newList) => {
    const normalized = newList.map((s, idx) => ({ ...s, order: idx }));
    updateLP({ sections: normalized });
  };

  const moveSection = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    reorderSections(copy);
  };

  const handleDropSection = (dropIdx) => {
    if (dragIdx === null || dragIdx === dropIdx) return;
    const copy = [...sections];
    const [moved] = copy.splice(dragIdx, 1);
    copy.splice(dropIdx, 0, moved);
    setDragIdx(null);
    reorderSections(copy);
  };

  const addSection = (type) => {
    const meta = SECTION_TYPES.find((s) => s.type === type);
    const newSec = {
      id: `sec-${Date.now()}`,
      type,
      title: meta?.title || 'New Section',
      enabled: true,
      order: sections.length,
      data: type === 'about' ? { content: '' } : { items: [] },
    };
    updateLP({ sections: [...sections, newSec] });
    setSelectedSectionId(newSec.id);
  };

  const updateSection = (secId, patch) => {
    updateLP({
      sections: sections.map((s) => (s.id === secId ? { ...s, ...patch } : s)),
    });
  };

  const removeSection = (secId) => {
    const filtered = sections.filter((s) => s.id !== secId);
    reorderSections(filtered);
    if (selectedSectionId === secId) {
      setSelectedSectionId(filtered[0]?.id || null);
    }
  };

  // Form Builder Helpers
  const addFormField = () => {
    const idx = event.formFields.length + 1;
    const newField = {
      id: `fld-${Date.now()}`,
      label: `Custom Field ${idx}`,
      name: `custom_field_${Date.now()}`,
      type: 'short_text',
      required: false,
      placeholder: '',
      options: ['Option 1', 'Option 2'],
      order: event.formFields.length,
    };
    setEvent({ ...event, formFields: [...event.formFields, newField] });
  };

  const updateFormField = (fldId, patch) => {
    setEvent({
      ...event,
      formFields: event.formFields.map((f) => (f.id === fldId ? { ...f, ...patch } : f)),
    });
  };

  const removeFormField = (fldId) => {
    setEvent({
      ...event,
      formFields: event.formFields.filter((f) => f.id !== fldId),
    });
  };

  const moveFormField = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= event.formFields.length) return;
    const copy = [...event.formFields];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setEvent({ ...event, formFields: copy.map((f, i) => ({ ...f, order: i })) });
  };

  if (loading || !event) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      </div>
    );
  }

  const activeSection = sections.find((s) => s.id === selectedSectionId);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Builder Toolbar */}
      <div className="sticky top-16 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                {event.name}
              </h1>
              <p className="text-xs text-slate-500">
                Public URL: <span className="font-mono text-indigo-600">/event/{event.slug}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab('landing')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'landing' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <LayoutTemplate className="h-3.5 w-3.5" /> Landing Page
            </button>
            <button
              onClick={() => setActiveTab('form')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'form' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" /> Form Builder
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'preview' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Live Preview
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link to={`/events/${id}/manage`} className="btn-secondary px-3 py-2 text-xs">
              <Settings className="h-3.5 w-3.5" /> Manage
            </Link>
            <button onClick={handleSave} disabled={saving} className="btn-secondary px-3 py-2 text-xs">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save
            </button>
            <button onClick={togglePublish} className="btn-primary px-3.5 py-2 text-xs">
              <Globe className="h-3.5 w-3.5" />
              {event.status === 'published' ? 'Unpublish' : 'Publish Live'}
            </button>
            {event.status === 'published' && (
              <Link
                to={`/event/${event.slug}`}
                target="_blank"
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                title="View public page"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* TAB 1: LANDING PAGE BUILDER */}
      {activeTab === 'landing' && (
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Panel: Theme, Hero, Sections Order */}
          <div className="space-y-6 lg:col-span-5">
            {/* Template & Theme */}
            <div className="card p-5">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                Template & Appearance
              </h2>

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {[
                  { id: 'modern', label: 'Minimal Paper', bg: '#FAFAFA', dot: '#18181b', accent: '#e11d48' },
                  { id: 'luma_warm', label: 'Warm Sunset', bg: '#FDF8F6', dot: '#e11d48', accent: '#f97316' },
                  { id: 'luma_glass', label: 'Aurora Mint', bg: '#F3FAF7', dot: '#059669', accent: '#0d9488' },
                  { id: 'summit', label: 'Obsidian', bg: '#09090B', dot: '#7c3aed', accent: '#a78bfa' },
                  { id: 'executive', label: 'Noir Mono', bg: '#0A0A0A', dot: '#ffffff', accent: '#a3a3a3' },
                  { id: 'cyber_lime', label: 'Neo Lime', bg: '#0B1120', dot: '#84cc16', accent: '#22c55e' },
                ].map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      updateLP({
                        template: tpl.id,
                        theme: {
                          ...event.landingPage.theme,
                          primaryColor: tpl.dot,
                          accentColor: tpl.accent,
                        },
                      })
                    }
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                      event.landingPage.template === tpl.id
                        ? 'border-zinc-900 bg-zinc-100 text-zinc-900 ring-1 ring-zinc-900'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-black/10"
                      style={{ backgroundColor: tpl.bg }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: tpl.dot }}
                      />
                    </span>
                    <span className="truncate">{tpl.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Primary</label>
                  <input
                    type="color"
                    value={event.landingPage.theme?.primaryColor || '#4f46e5'}
                    onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                    className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Accent</label>
                  <input
                    type="color"
                    value={event.landingPage.theme?.accentColor || '#0ea5e9'}
                    onChange={(e) => updateTheme({ accentColor: e.target.value })}
                    className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Font</label>
                  <select
                    value={event.landingPage.theme?.fontFamily || 'Inter'}
                    onChange={(e) => updateTheme({ fontFamily: e.target.value })}
                    className="input-field py-1.5 text-xs"
                  >
                    <option value="Inter">Inter</option>
                    <option value="Plus Jakarta Sans">Jakarta</option>
                    <option value="Georgia, serif">Serif</option>
                    <option value="monospace">Mono</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Hero Editor */}
            <div className="card space-y-4 p-5">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                Hero Section
              </h2>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Hero Heading
                </label>
                <input
                  type="text"
                  value={event.landingPage.heroHeading || ''}
                  onChange={(e) => updateLP({ heroHeading: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Subheading
                </label>
                <textarea
                  rows={2}
                  value={event.landingPage.heroSubheading || ''}
                  onChange={(e) => updateLP({ heroSubheading: e.target.value })}
                  className="input-field"
                />
              </div>

              <ImageUpload
                label="Hero Banner Image"
                value={event.bannerImage}
                onChange={(url) => setEvent({ ...event, bannerImage: url })}
              />

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Event Gallery Photos (optional)
                </label>
                {event.galleryImages?.length > 0 && (
                  <div className="mb-2 grid grid-cols-3 gap-2">
                    {event.galleryImages.map((img, i) => (
                      <div key={i} className="relative overflow-hidden rounded-lg border border-zinc-200">
                        <img src={img} alt={`Gallery ${i + 1}`} className="h-16 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setEvent({
                              ...event,
                              galleryImages: event.galleryImages.filter((_, idx) => idx !== i),
                            })
                          }
                          className="absolute right-1 top-1 rounded bg-zinc-900/80 px-1.5 text-[10px] font-bold text-white"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <ImageUpload
                  value=""
                  onChange={(url) => {
                    if (url) {
                      setEvent({
                        ...event,
                        galleryImages: [...(event.galleryImages || []), url],
                      });
                    }
                  }}
                  hint="Add another event photo"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Highlights</label>
                <div className="flex flex-wrap gap-1.5">
                  {(event.landingPage.highlights || []).map((h, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                    >
                      {h}
                      <button
                        type="button"
                        onClick={() =>
                          updateLP({
                            highlights: event.landingPage.highlights.filter((_, idx) => idx !== i),
                          })
                        }
                        className="text-indigo-400 hover:text-indigo-700"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    placeholder="Add highlight badge..."
                    className="input-field py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newHighlight.trim()) return;
                      updateLP({
                        highlights: [...(event.landingPage.highlights || []), newHighlight.trim()],
                      });
                      setNewHighlight('');
                    }}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Sections List (Drag & Drop + Up/Down) */}
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                  Page Sections (Drag to reorder)
                </h2>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) addSection(e.target.value);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  <option value="">+ Add Section</option>
                  {SECTION_TYPES.map((s) => (
                    <option key={s.type} value={s.type}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 space-y-2">
                {sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropSection(idx)}
                    onClick={() => setSelectedSectionId(sec.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                      selectedSectionId === sec.id
                        ? 'border-indigo-500 bg-indigo-50/50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <GripVertical className="h-4 w-4 cursor-grab text-slate-400" />
                      <input
                        type="checkbox"
                        checked={sec.enabled}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => updateSection(sec.id, { enabled: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                      <span className="text-sm font-semibold text-slate-800">{sec.title}</span>
                    </div>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === sections.length - 1}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSection(sec.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Section Content Editor */}
          <div className="lg:col-span-7">
            {activeSection ? (
              <div className="card p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex-1 pr-4">
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={activeSection.title}
                      onChange={(e) => updateSection(activeSection.id, { title: e.target.value })}
                      className="input-field font-display font-bold"
                    />
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase text-slate-600">
                    {activeSection.type}
                  </span>
                </div>

                <div className="mt-6">
                  {activeSection.type === 'about' && (
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        About Content
                      </label>
                      <textarea
                        rows={6}
                        value={activeSection.data?.content || ''}
                        onChange={(e) =>
                          updateSection(activeSection.id, {
                            data: { ...activeSection.data, content: e.target.value },
                          })
                        }
                        placeholder="Share the story, mission, and key takeaways of this event..."
                        className="input-field"
                      />
                    </div>
                  )}

                  {activeSection.type === 'venue' && (
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Venue Name & Address
                        </label>
                        <input
                          type="text"
                          value={activeSection.data?.venueName || ''}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              data: { ...activeSection.data, venueName: e.target.value },
                            })
                          }
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Directions & Parking Info
                        </label>
                        <textarea
                          rows={3}
                          value={activeSection.data?.directions || ''}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              data: { ...activeSection.data, directions: e.target.value },
                            })
                          }
                          className="input-field"
                        />
                      </div>
                    </div>
                  )}

                  {activeSection.type === 'contact' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Contact Email
                        </label>
                        <input
                          type="email"
                          value={activeSection.data?.email || ''}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              data: { ...activeSection.data, email: e.target.value },
                            })
                          }
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Contact Phone
                        </label>
                        <input
                          type="tel"
                          value={activeSection.data?.phone || ''}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              data: { ...activeSection.data, phone: e.target.value },
                            })
                          }
                          className="input-field"
                        />
                      </div>
                    </div>
                  )}

                  {['schedule', 'speakers', 'sponsors', 'faqs'].includes(activeSection.type) && (
                    <SectionItemsEditor
                      section={activeSection}
                      onChange={(items) =>
                        updateSection(activeSection.id, {
                          data: { ...activeSection.data, items },
                        })
                      }
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="card p-12 text-center text-sm text-slate-500">
                Select a section on the left to edit its content.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DYNAMIC REGISTRATION FORM BUILDER */}
      {activeTab === 'form' && (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Dynamic Registration Form Builder
              </h2>
              <p className="text-sm text-slate-500">
                Customize the fields participants fill out on your public event page.
              </p>
            </div>
            <button type="button" onClick={addFormField} className="btn-primary">
              <Plus className="h-4 w-4" /> Add Field
            </button>
          </div>

          <div className="space-y-4">
            {event.formFields.map((fld, idx) => (
              <div key={fld.id} className="card p-5">
                <div className="grid items-start gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Field Label
                    </label>
                    <input
                      type="text"
                      value={fld.label}
                      onChange={(e) => updateFormField(fld.id, { label: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Field Type
                    </label>
                    <select
                      value={fld.type}
                      onChange={(e) => updateFormField(fld.id, { type: e.target.value })}
                      className="input-field"
                    >
                      {FIELD_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Placeholder
                    </label>
                    <input
                      type="text"
                      value={fld.placeholder || ''}
                      onChange={(e) => updateFormField(fld.id, { placeholder: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-1 pt-6 sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => moveFormField(idx, -1)}
                      disabled={idx === 0}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveFormField(idx, 1)}
                      disabled={idx === event.formFields.length - 1}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFormField(fld.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={fld.required}
                      onChange={(e) => updateFormField(fld.id, { required: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    Mandatory field
                  </label>

                  {['dropdown', 'radio', 'checkbox'].includes(fld.type) && (
                    <div className="flex-1">
                      <input
                        type="text"
                        value={(fld.options || []).join(', ')}
                        onChange={(e) =>
                          updateFormField(fld.id, {
                            options: e.target.value.split(',').map((o) => o.trim()),
                          })
                        }
                        placeholder="Comma-separated options (e.g. Option 1, Option 2)"
                        className="input-field py-1.5 text-xs"
                      />
                    </div>
                  )}

                  {['short_text', 'long_text'].includes(fld.type) && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        placeholder="Min chars"
                        value={fld.validation?.minLength ?? ''}
                        onChange={(e) =>
                          updateFormField(fld.id, {
                            validation: {
                              ...fld.validation,
                              minLength: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        className="input-field w-24 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        min={1}
                        placeholder="Max chars"
                        value={fld.validation?.maxLength ?? ''}
                        onChange={(e) =>
                          updateFormField(fld.id, {
                            validation: {
                              ...fld.validation,
                              maxLength: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        className="input-field w-24 py-1.5 text-xs"
                      />
                    </div>
                  )}

                  {fld.type === 'number' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="Min val"
                        value={fld.validation?.min ?? ''}
                        onChange={(e) =>
                          updateFormField(fld.id, {
                            validation: {
                              ...fld.validation,
                              min: e.target.value !== '' ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        className="input-field w-24 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Max val"
                        value={fld.validation?.max ?? ''}
                        onChange={(e) =>
                          updateFormField(fld.id, {
                            validation: {
                              ...fld.validation,
                              max: e.target.value !== '' ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        className="input-field w-24 py-1.5 text-xs"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: LIVE PREVIEW */}
      {activeTab === 'preview' && (
        <div className="border-t border-slate-200">
          <div className="bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-800">
            Preview Mode — Click "Save" or "Publish Live" in the toolbar to apply changes.
          </div>
          <LandingPageRenderer
            event={event}
            availability={{
              isRegistrationOpen: true,
              seatsRemaining: event.maxRegistrations,
            }}
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
              <h3 className="font-display text-lg font-bold">Register for {event.name}</h3>
              <p className="mt-1 text-xs text-slate-500">
                Preview of your ticket tiers & dynamic registration form
              </p>
              <div className="mt-4 space-y-2">
                {event.ticketCategories.map((t, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm"
                  >
                    <span className="font-semibold">{t.name}</span>
                    <span className="text-xs font-medium text-emerald-600">
                      {t.quantity - (t.registeredCount || 0)} left • Free
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-5 space-y-3">
                {event.formFields.map((f) => (
                  <div key={f.id}>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      {f.label} {f.required && <span className="text-rose-500">*</span>}
                    </label>
                    <input
                      disabled
                      placeholder={f.placeholder || f.type}
                      className="input-field bg-slate-50 py-2 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </LandingPageRenderer>
        </div>
      )}
    </div>
  );
}

function SectionItemsEditor({ section, onChange }) {
  const items = section.data?.items || [];

  const addItem = () => {
    const templates = {
      schedule: { time: '11:00 AM', title: '', speaker: '', description: '' },
      speakers: { name: '', role: '', avatar: '' },
      sponsors: { name: '', tier: 'Gold Sponsor', logo: '' },
      faqs: { question: '', answer: '' },
    };
    onChange([...items, templates[section.type]]);
  };

  const updateItem = (idx, key, val) => {
    onChange(items.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));
  };

  const removeItem = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      {items.map((item, idx) => (
        <div key={idx} className="relative rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <button
            type="button"
            onClick={() => removeItem(idx)}
            className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          {section.type === 'schedule' && (
            <div className="grid gap-3 pr-8 sm:grid-cols-2">
              <input
                type="text"
                value={item.time}
                onChange={(e) => updateItem(idx, 'time', e.target.value)}
                placeholder="Time (e.g. 10:30 AM)"
                className="input-field"
              />
              <input
                type="text"
                value={item.speaker}
                onChange={(e) => updateItem(idx, 'speaker', e.target.value)}
                placeholder="Speaker name"
                className="input-field"
              />
              <input
                type="text"
                value={item.title}
                onChange={(e) => updateItem(idx, 'title', e.target.value)}
                placeholder="Session title"
                className="input-field sm:col-span-2"
              />
              <textarea
                rows={2}
                value={item.description}
                onChange={(e) => updateItem(idx, 'description', e.target.value)}
                placeholder="Short session summary"
                className="input-field sm:col-span-2"
              />
            </div>
          )}

          {section.type === 'speakers' && (
            <div className="grid gap-3 pr-8 sm:grid-cols-2">
              <input
                type="text"
                value={item.name}
                onChange={(e) => updateItem(idx, 'name', e.target.value)}
                placeholder="Speaker Name"
                className="input-field"
              />
              <input
                type="text"
                value={item.role}
                onChange={(e) => updateItem(idx, 'role', e.target.value)}
                placeholder="Role / Company"
                className="input-field"
              />
            </div>
          )}

          {section.type === 'sponsors' && (
            <div className="grid gap-3 pr-8 sm:grid-cols-2">
              <input
                type="text"
                value={item.name}
                onChange={(e) => updateItem(idx, 'name', e.target.value)}
                placeholder="Sponsor Name"
                className="input-field"
              />
              <input
                type="text"
                value={item.tier}
                onChange={(e) => updateItem(idx, 'tier', e.target.value)}
                placeholder="Tier (e.g. Platinum)"
                className="input-field"
              />
            </div>
          )}

          {section.type === 'faqs' && (
            <div className="space-y-3 pr-8">
              <input
                type="text"
                value={item.question}
                onChange={(e) => updateItem(idx, 'question', e.target.value)}
                placeholder="Question"
                className="input-field"
              />
              <textarea
                rows={2}
                value={item.answer}
                onChange={(e) => updateItem(idx, 'answer', e.target.value)}
                placeholder="Answer"
                className="input-field"
              />
            </div>
          )}
        </div>
      ))}

      <button type="button" onClick={addItem} className="btn-secondary w-full">
        <Plus className="h-4 w-4" /> Add Item
      </button>
    </div>
  );
}
