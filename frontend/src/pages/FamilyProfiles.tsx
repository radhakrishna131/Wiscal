import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useActiveProfile } from '../contexts/ActiveProfileContext';
import { api } from '../services/api';
import { FamilyProfile } from '../types';
import { Users, Plus, Edit2, Trash2, Shield, Heart, X, Check } from 'lucide-react';

export const FamilyProfiles: React.FC = () => {
  const { t } = useLanguage();
  const { profiles, activeProfile, setActiveProfileId, refreshProfiles, isLoading } = useActiveProfile();

  const [showModal, setShowModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<FamilyProfile | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    relationship: 'Mother',
    date_of_birth: '',
    gender: 'Female',
    blood_group: 'O+',
    known_allergies: '',
    emergency_contact: ''
  });

  const relationships = ['Self', 'Father', 'Mother', 'Spouse', 'Child', 'Grandparent', 'Other'];

  const handleOpenAdd = () => {
    setEditingProfile(null);
    setFormData({
      name: '',
      relationship: 'Mother',
      date_of_birth: '',
      gender: 'Female',
      blood_group: 'O+',
      known_allergies: '',
      emergency_contact: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p: FamilyProfile) => {
    setEditingProfile(p);
    setFormData({
      name: p.name,
      relationship: p.relationship,
      date_of_birth: p.date_of_birth || '',
      gender: p.gender || 'Other',
      blood_group: p.blood_group || '',
      known_allergies: p.known_allergies || '',
      emergency_contact: p.emergency_contact || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (p: FamilyProfile) => {
    if (p.is_primary === 1) {
      alert('The primary profile cannot be deleted.');
      return;
    }
    if (!window.confirm(`Delete profile for ${p.name}? All health records under this profile will be removed.`)) return;

    try {
      await api.deleteProfile(p.id);
      refreshProfiles();
    } catch (err) {
      console.error('Delete profile error:', err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      if (editingProfile) {
        await api.updateFamilyProfile(editingProfile.id, formData);
      } else {
        await api.createProfile(formData);
      }
      setShowModal(false);
      refreshProfiles();
    } catch (err) {
      console.error('Save profile error:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 pb-24 animate-fade-in space-y-6 text-left">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-600" />
            <span>{t.nav_family}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Maintain independent healthcare records and medication schedules for your loved ones.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs shadow-md flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Family Member</span>
        </button>
      </div>

      {/* Profile Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {profiles.map(p => {
          const isActive = activeProfile?.id === p.id;

          return (
            <div
              key={p.id}
              className={`rounded-3xl p-5 border transition-all relative flex flex-col justify-between ${
                isActive
                  ? 'bg-white dark:bg-slate-800 border-teal-600 ring-2 ring-teal-600/30 shadow-md'
                  : 'bg-white dark:bg-slate-800 border-teal-100 dark:border-slate-700 hover:border-teal-300 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-10 h-10 rounded-2xl bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-300 flex items-center justify-center font-black text-sm">
                      {p.name.charAt(0)}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {p.name}
                      </h3>
                      <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                        {p.relationship} {p.is_primary === 1 ? '• Primary' : ''}
                      </span>
                    </div>
                  </div>

                  {isActive ? (
                    <span className="px-2.5 py-1 rounded-full bg-teal-700 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Active
                    </span>
                  ) : (
                    <button
                      onClick={() => setActiveProfileId(p.id)}
                      className="px-3 py-1.5 rounded-xl border border-teal-200 dark:border-slate-600 hover:bg-teal-50 dark:hover:bg-slate-700 text-teal-800 dark:text-teal-300 text-xs font-bold"
                    >
                      Switch To
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 mb-4">
                  {p.date_of_birth && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">DOB:</span>
                      <span className="font-semibold">{p.date_of_birth}</span>
                    </div>
                  )}
                  {p.blood_group && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Blood Group:</span>
                      <span className="font-bold text-red-600 dark:text-red-400">{p.blood_group}</span>
                    </div>
                  )}
                  {p.known_allergies && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Allergies:</span>
                      <span className="font-semibold text-amber-700 dark:text-amber-400">{p.known_allergies}</span>
                    </div>
                  )}
                  {p.emergency_contact && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Contact:</span>
                      <span className="font-semibold">{p.emergency_contact}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Edit / Delete actions */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <button
                  onClick={() => handleOpenEdit(p)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 inline-flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>

                {p.is_primary !== 1 && (
                  <button
                    onClick={() => handleDelete(p)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                    title="Delete Profile"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Profile Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-teal-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingProfile ? 'Edit Family Profile' : 'Add Family Member'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs sm:text-sm text-left">
              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Lakshmi Amma"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Relationship
                  </label>
                  <select
                    value={formData.relationship}
                    onChange={e => setFormData({ ...formData, relationship: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  >
                    {relationships.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formData.date_of_birth}
                    onChange={e => setFormData({ ...formData, date_of_birth: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Blood Group
                  </label>
                  <input
                    type="text"
                    value={formData.blood_group}
                    onChange={e => setFormData({ ...formData, blood_group: e.target.value })}
                    placeholder="e.g. O+, B+, A-"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Emergency Contact
                  </label>
                  <input
                    type="text"
                    value={formData.emergency_contact}
                    onChange={e => setFormData({ ...formData, emergency_contact: e.target.value })}
                    placeholder="+91 ..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Known Allergies
                </label>
                <input
                  type="text"
                  value={formData.known_allergies}
                  onChange={e => setFormData({ ...formData, known_allergies: e.target.value })}
                  placeholder="e.g. Penicillin, Peanuts"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 dark:text-slate-300"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
